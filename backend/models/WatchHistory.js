const mongoose = require('mongoose');

const watchHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mediaId: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['movie', 'series', 'anime'], required: true },
    year: { type: Number },
    status: {
      type: String,
      enum: ['watching', 'completed', 'plan_to_watch', 'dropped'],
      default: 'plan_to_watch',
    },
    rating: { type: Number, min: 0, max: 10, default: null },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

watchHistorySchema.index({ user: 1, mediaId: 1 }, { unique: true });

module.exports = mongoose.model('WatchHistory', watchHistorySchema);
