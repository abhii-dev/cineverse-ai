const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mediaId: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['movie', 'series', 'anime'], required: true },
    year: { type: Number },
    genres: { type: [String], default: [] },
    poster: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, mediaId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
