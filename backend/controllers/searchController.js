const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { retrieve } = require('../services/ragService');

// @desc    Semantic search over the media catalog with optional filters
// @route   GET /api/search?q=...&genre=&type=&yearMin=&yearMax=&ratingMin=&runtimeMax=&language=&topK=
const semanticSearch = asyncHandler(async (req, res) => {
  const { q, genre, type, yearMin, yearMax, ratingMin, runtimeMax, language, topK } = req.query;

  if (!q || !q.trim()) {
    throw new ApiError(400, 'Query parameter "q" is required');
  }

  const filters = { genre, type, yearMin, yearMax, ratingMin, runtimeMax, language };
  Object.keys(filters).forEach((k) => filters[k] === undefined && delete filters[k]);

  const results = await retrieve(q, filters, topK ? parseInt(topK, 10) : undefined);

  res.json({
    success: true,
    count: results.length,
    results: results.map((r) => ({ id: r.id, score: r.score, ...r.payload })),
  });
});

module.exports = { semanticSearch };
