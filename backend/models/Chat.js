const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema(
  {
    mediaId: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['movie', 'series', 'anime'], required: true },
    year: { type: Number },
    score: { type: Number },
    reason: { type: String, default: '' },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    sources: { type: [sourceSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New conversation' },
    messages: { type: [messageSchema], default: [] },
    filters: {
      genre: { type: String, default: '' },
      type: { type: String, default: '' },
      yearMin: { type: Number, default: null },
      yearMax: { type: Number, default: null },
      ratingMin: { type: Number, default: null },
      runtimeMax: { type: Number, default: null },
      language: { type: String, default: '' },
    },
    spoilerFreeMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chat', chatSchema);
