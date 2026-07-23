const Favorite = require('../models/Favorite');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    List favorites for logged in user
// @route   GET /api/favorites
const listFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, favorites });
});

// @desc    Add a favorite
// @route   POST /api/favorites
const addFavorite = asyncHandler(async (req, res) => {
  const { mediaId, title, type, year, genres, poster, note } = req.body;
  if (!mediaId || !title || !type) {
    throw new ApiError(400, 'mediaId, title and type are required');
  }

  const existing = await Favorite.findOne({ user: req.user._id, mediaId });
  if (existing) throw new ApiError(409, 'This item is already in your favorites');

  const favorite = await Favorite.create({
    user: req.user._id,
    mediaId,
    title,
    type,
    year,
    genres,
    poster,
    note,
  });

  res.status(201).json({ success: true, favorite });
});

// @desc    Remove a favorite
// @route   DELETE /api/favorites/:id
const removeFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!favorite) throw new ApiError(404, 'Favorite not found');
  res.json({ success: true, message: 'Removed from favorites' });
});

module.exports = { listFavorites, addFavorite, removeFavorite };
