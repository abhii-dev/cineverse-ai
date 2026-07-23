const { generateEmbedding, chatCompletion, streamChatCompletion } = require('./mistralService');
const { searchSimilar } = require('../vector/qdrantVectorStore');
const { RAG_TOP_K } = require('../config/env');
const analyzeQuery = require('../utils/queryAnalyzer');

/**
 * Formats a retrieved media payload into a compact context block for the LLM prompt.
 */
function formatContextItem(item, index) {
  const p = item.payload;
  const castList = Array.isArray(p.cast) ? p.cast.slice(0, 5).join(', ') : '';
  return [
    `[${index + 1}] Title: ${p.title} (${p.year || 'N/A'})`,
    `Type: ${p.type}`,
    `Genres: ${(p.genres || []).join(', ')}`,
    `Rating: ${p.rating ?? 'N/A'}  Runtime: ${p.runtime ?? 'N/A'} min  Language: ${p.language || 'N/A'}`,
    p.director ? `Director: ${p.director}` : null,
    p.studio ? `Studio: ${p.studio}` : null,
    castList ? `Cast: ${castList}` : null,
    `Overview: ${p.overview}`,
    p.keywords && p.keywords.length ? `Keywords: ${p.keywords.join(', ')}` : null,
    `Relevance score: ${item.score.toFixed(3)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildSystemPrompt({ spoilerFreeMode }) {
  return [
    'You are CineVerse AI, an expert entertainment recommendation assistant specializing in Movies, TV Series, and Anime.',
    'You answer ONLY using the CONTEXT provided below, which was retrieved via semantic search from a curated media database.',
    'Never invent titles, cast members, or plot details that are not present in the context.',
    'If the context does not contain a good match for the user request, say so honestly and suggest refining the query.',
    'For every recommendation you make, briefly explain WHY it matches the user\'s request (tone, themes, genre, or similarity to a reference title they mentioned).',
    'You are encouraged to make cross-domain recommendations when relevant (e.g. recommending an anime for someone who liked a movie, or a series for someone who liked an anime), as long as the item exists in the provided context.',
    spoilerFreeMode
      ? 'SPOILER-FREE MODE IS ON: do not reveal plot twists, character deaths, endings, or major turning points. Keep descriptions to premise and tone only.'
      : 'Spoiler-free mode is off, but still avoid revealing major endings unless the user explicitly asks for spoilers.',
    'Format your answer in clean Markdown with a short intro line, then a list of recommendations with bold titles, then a one-line "why it fits" for each.',
  ].join('\n');
}

function buildUserPrompt(query, contextItems, filters) {
  const contextBlock = contextItems.length
    ? contextItems.map(formatContextItem).join('\n\n')
    : 'No relevant items were found in the database for this query.';

  const filterDescription = describeFilters(filters);

  return [
    `USER REQUEST: ${query}`,
    filterDescription ? `ACTIVE FILTERS: ${filterDescription}` : '',
    '',
    'CONTEXT (retrieved candidates):',
    contextBlock,
    '',
    'Using ONLY the titles above, recommend the best matching items and explain why each fits the request.',
  ]
    .filter(Boolean)
    .join('\n');
}

function describeFilters(filters = {}) {
  const parts = [];
  if (filters.type) parts.push(`type=${filters.type}`);
  if (filters.genres?.length) {
  parts.push(`genres=${filters.genres.join(", ")}`);
}
  if (filters.yearMin || filters.yearMax) {
    parts.push(`year=${filters.yearMin || 'any'}-${filters.yearMax || 'any'}`);
  }
  if (filters.ratingMin) parts.push(`rating>=${filters.ratingMin}`);
  if (filters.runtimeMax) parts.push(`runtime<=${filters.runtimeMax}min`);
  if (filters.language) parts.push(`language=${filters.language}`);
  return parts.join(', ');
}

function reRankResults(results) {
  if (!results.length) return results;

  const maxRating = Math.max(...results.map(r => r.payload.rating || 0), 1);
  const maxPopularity = Math.max(...results.map(r => r.payload.popularity || 0), 1);
  const maxVotes = Math.max(...results.map(r => r.payload.voteCount || 0), 1);

  return results
    .map((item) => {
      const semantic = item.score; // 0-1
      const rating = (item.payload.rating || 0) / maxRating;
      const popularity = (item.payload.popularity || 0) / maxPopularity;
      const votes = (item.payload.voteCount || 0) / maxVotes;

      const finalScore =
        semantic * 0.65 +
        rating * 0.20 +
        popularity * 0.10 +
        votes * 0.05;

      return {
        ...item,
        finalScore,
      };
    })
    .sort((a, b) => b.finalScore - a.finalScore);
}

/**
 * Runs the retrieval step only: embeds the query and searches Qdrant.
 */
async function retrieve(query, filters = {}, topK = RAG_TOP_K) {
  // Extract filters from the user's natural language
  const parsedFilters = analyzeQuery(query);

  // Merge with explicit filters sent from frontend
  // Explicit frontend filters take priority
  const finalFilters = {
    ...parsedFilters,
    ...filters,
  };

  console.log("Hybrid Search Filters:", finalFilters);

  const vector = await generateEmbedding(query);

const results = await searchSimilar(
    vector,
    finalFilters,
    Math.max(topK * 3, 20)
);

const rankedResults = reRankResults(results);

console.log("\n===== Re-ranked Results =====");

rankedResults.slice(0, topK).forEach((item, index) => {
  console.log(
    `${index + 1}. ${item.payload.title}
       Semantic: ${item.score.toFixed(3)}
       Final:    ${item.finalScore.toFixed(3)}
       Rating:   ${item.payload.rating}
       Popularity:${item.payload.popularity}
       Votes:    ${item.payload.voteCount}`
  );
});

return rankedResults.slice(0, topK);
}

/**
 * Full RAG pipeline (non-streaming): retrieve -> build prompt -> generate.
 * Returns the answer text plus the source items used.
 */
async function generateAnswer({ query, filters = {}, spoilerFreeMode = false, history = [] }) {
  const contextItems = await retrieve(query, filters);

  const systemPrompt = buildSystemPrompt({ spoilerFreeMode });
  const userPrompt = buildUserPrompt(query, contextItems, filters);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userPrompt },
  ];

  const answer = await chatCompletion(messages, { temperature: 0.5, maxTokens: 1000 });

  const recommendations = contextItems.map((item) => ({
  mediaId: String(item.id),
  title: item.payload.title,
  type: item.payload.type,
  year: item.payload.year,
  rating: item.payload.rating,
  runtime: item.payload.runtime,
  language: item.payload.language,
  genres: item.payload.genres,
  director: item.payload.director,
  poster: item.payload.poster,
  backdrop: item.payload.backdrop,
  overview: item.payload.overview,
  score: item.finalScore ?? item.score,
}));

  return { answer, recommendations };
}

/**
 * Full RAG pipeline (streaming): retrieve -> build prompt -> stream tokens.
 * onToken(chunk) is invoked as text streams in; resolves with { answer, sources }.
 */
async function streamAnswer({ query, filters = {}, spoilerFreeMode = false, history = [] }, onToken) {
  const contextItems = await retrieve(query, filters);

  const systemPrompt = buildSystemPrompt({ spoilerFreeMode });
  const userPrompt = buildUserPrompt(query, contextItems, filters);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userPrompt },
  ];

  const answer = await streamChatCompletion(messages, onToken, { temperature: 0.5, maxTokens: 1000 });

  const sources = contextItems.map((item) => ({
    mediaId: String(item.id),
    title: item.payload.title,
    type: item.payload.type,
    year: item.payload.year,
    score: item.finalScore ?? item.score,
  }));

  return { answer, sources };
}

module.exports = { retrieve, generateAnswer, streamAnswer };
