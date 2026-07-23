/**
 * Builds a single natural-language text blob per media item, optimized for
 * semantic embedding: it front-loads the most distinguishing signals
 * (title, type, genres, keywords, overview) so vector similarity captures
 * theme/tone/mood rather than just surface keywords.
 */
function buildEmbeddingText(item) {
  return [
    `Title: ${item.title}`,
    `Type: ${item.type}`,
    `Genres: ${(item.genres || []).join(', ')}`,
    `Keywords: ${(item.keywords || []).join(', ')}`,
    `Overview: ${item.overview}`,
    item.director ? `Director: ${item.director}` : '',
    item.studio ? `Studio: ${item.studio}` : '',
    item.cast && item.cast.length ? `Cast: ${item.cast.join(', ')}` : '',
    `Year: ${item.year}`,
  ]
    .filter(Boolean)
    .join('\n');
}

module.exports = buildEmbeddingText;
