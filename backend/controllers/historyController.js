const WatchHistory = require('../models/WatchHistory');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    List watch history for logged in user
// @route   GET /api/history
const listHistory = asyncHandler(async (req, res) => {
  const history = await WatchHistory.find({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json({ success: true, history });
});

// @desc    Add or update a watch history entry
// @route   POST /api/history
const upsertHistory = asyncHandler(async (req, res) => {
  const { mediaId, title, type, year, status, rating } = req.body;
  if (!mediaId || !title || !type) {
    throw new ApiError(400, 'mediaId, title and type are required');
  }

  const entry = await WatchHistory.findOneAndUpdate(
    { user: req.user._id, mediaId },
    { title, type, year, status, rating, viewedAt: new Date() },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({ success: true, entry });
});

// @desc    Delete a watch history entry
// @route   DELETE /api/history/:id
const deleteHistory = asyncHandler(async (req, res) => {
  const entry = await WatchHistory.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!entry) throw new ApiError(404, 'History entry not found');
  res.json({ success: true, message: 'Removed from watch history' });
});

module.exports = { listHistory, upsertHistory, deleteHistory };
