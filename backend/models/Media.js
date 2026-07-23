const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    tmdbId: {
      type: Number,
      unique: true,
      sparse: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["movie", "tv", "anime"],
      required: true,
      index: true,
    },

    overview: String,

    genres: {
      type: [String],
      default: [],
    },

    keywords: {
      type: [String],
      default: [],
    },

    director: String,

    cast: {
      type: [String],
      default: [],
    },

    studio: String,

    language: String,

    runtime: Number,

    rating: Number,

    poster: String,

    backdrop: String,

    releaseDate: Date,

    year: Number,

    popularity: Number,

    voteCount: Number,

    status: String,

    tagline: String,

    movieCollection: String,

    embeddingStatus: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Media", mediaSchema);