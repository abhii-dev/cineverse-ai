const { qdrantClient } = require('../config/qdrant');
const { QDRANT_COLLECTION } = require('../config/env');

/**
 * Upsert a batch of media points into Qdrant.
 * @param {Array<{id: string|number, vector: number[], payload: object}>} points
 */
async function upsertPoints(points) {
  await qdrantClient.put(`/collections/${QDRANT_COLLECTION}/points?wait=true`, {
    points,
  });
}

/**
 * Build a Qdrant filter object from user-supplied metadata filters.
 */
function buildFilter(filters = {}) {
  const must = [];

  if (filters.type) {
    must.push({ key: 'type', match: { value: filters.type } });
  }
  // Multiple genres (AND)
if (filters.genres?.length) {
    filters.genres.forEach((genre) => {
        must.push({
            key: "genres",
            match: {
                value: genre
            }
        });
    });
}
  if (filters.language) {
    must.push({ key: 'language', match: { value: filters.language } });
  }
  if (filters.yearMin || filters.yearMax) {
    const range = {};
    if (filters.yearMin) range.gte = Number(filters.yearMin);
    if (filters.yearMax) range.lte = Number(filters.yearMax);
    must.push({ key: 'year', range });
  }
  if (filters.ratingMin) {
    must.push({ key: 'rating', range: { gte: Number(filters.ratingMin) } });
  }
  if (filters.runtimeMax) {
    must.push({ key: 'runtime', range: { lte: Number(filters.runtimeMax) } });
  }

  return must.length > 0 ? { must } : undefined;
}

/**
 * Perform semantic search against the collection.
 * @param {number[]} vector query embedding
 * @param {object} filters metadata filters
 * @param {number} topK number of results
 */
async function searchSimilar(vector, filters = {}, topK = 8) {
  const body = {
    vector,
    limit: topK,
    with_payload: true,
    filter: buildFilter(filters),
  };

  console.log("\n========== SEARCH ==========");
console.log("Filters:");
console.dir(filters, { depth: null });

console.log("\nQdrant Filter:");
console.dir(buildFilter(filters), { depth: null });

  const { data } = await qdrantClient.post(`/collections/${QDRANT_COLLECTION}/points/search`, body);
  return data.result.map((r) => ({
  id: r.payload?.mongoId || r.id,
  score: r.score,
  payload: r.payload,
}));
}

async function countPoints() {
  const { data } = await qdrantClient.post(`/collections/${QDRANT_COLLECTION}/points/count`, {
    exact: true,
  });
  return data.result.count;
}

module.exports = { upsertPoints, searchSimilar, countPoints, buildFilter };
