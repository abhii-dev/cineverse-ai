const GENRES = [
  "action",
  "adventure",
  "animation",
  "comedy",
  "crime",
  "documentary",
  "drama",
  "family",
  "fantasy",
  "history",
  "horror",
  "music",
  "mystery",
  "romance",
  "science fiction",
  "sci-fi",
  "thriller",
  "tv movie",
  "war",
  "western",
];

const LANGUAGES = [
  "english",
  "hindi",
  "korean",
  "japanese",
  "tamil",
  "telugu",
  "malayalam",
  "kannada",
  "marathi",
  "spanish",
  "french",
  "german",
  "chinese",
];

const CURRENT_YEAR = new Date().getFullYear();

function analyzeQuery(query) {
  const text = query.toLowerCase();
  const filters = {};

  // -----------------------------
  // Genres (supports multiple)
  // -----------------------------
  const genres = GENRES.filter((g) => text.includes(g));

  if (genres.length) {
    filters.genres = [
      ...new Set(
        genres.map((genre) =>
          genre === "sci-fi"
            ? "Science Fiction"
            : capitalizeWords(genre)
        )
      ),
    ];
  }

  // -----------------------------
  // Family Friendly
  // -----------------------------
  if (text.includes("family") || text.includes("kids")) {
    filters.genres ??= [];

    if (!filters.genres.includes("Family")) {
      filters.genres.push("Family");
    }
  }

  // -----------------------------
  // Type
  // -----------------------------
  if (text.includes("movie") || text.includes("movies")) {
    filters.type = "movie";
  } else if (
    text.includes("tv") ||
    text.includes("series") ||
    text.includes("show") ||
    text.includes("shows")
  ) {
    filters.type = "tv";
  } else if (text.includes("anime")) {
    filters.type = "anime";
  }

  // -----------------------------
  // Relative Year Parsing
  // -----------------------------
  if (text.includes("latest")) {
    filters.yearMin = CURRENT_YEAR - 1;
  }

  if (text.includes("new")) {
    filters.yearMin = CURRENT_YEAR - 2;
  }

  if (text.includes("recent")) {
    filters.yearMin = CURRENT_YEAR - 3;
  }

  if (text.includes("classic")) {
    filters.yearMax = 1999;
  }

  if (text.includes("old")) {
    filters.yearMax = 2005;
  }

  // -----------------------------
  // Explicit Year Parsing
  // -----------------------------
  const after = text.match(/after\s+(\d{4})/);

  if (after) {
    filters.yearMin = Number(after[1]);
  }

  const before = text.match(/before\s+(\d{4})/);

  if (before) {
    filters.yearMax = Number(before[1]);
  }

  const from = text.match(/from\s+(\d{4})/);

  if (from) {
    filters.yearMin = Number(from[1]);
  }

  // -----------------------------
  // Runtime
  // -----------------------------
  const underHours = text.match(/under\s+(\d+)\s*hours?/);

  if (underHours) {
    filters.runtimeMax = Number(underHours[1]) * 60;
  }

  const underMinutes = text.match(/under\s+(\d+)\s*minutes?/);

  if (underMinutes) {
    filters.runtimeMax = Number(underMinutes[1]);
  }

  // -----------------------------
  // Rating
  // -----------------------------
  const rating = text.match(/(?:above|over)\s+(\d+(?:\.\d+)?)/);

  if (rating) {
    filters.ratingMin = Number(rating[1]);
  }

  if (
    text.includes("top rated") ||
    text.includes("highest rated") ||
    text.includes("highly rated") ||
    text.includes("best")
  ) {
    filters.ratingMin = Math.max(filters.ratingMin || 0, 8);
  }

  // -----------------------------
  // Language
  // -----------------------------
  const language = LANGUAGES.find((l) => text.includes(l));

  if (language) {
    filters.language = capitalizeWords(language);
  }

  // -----------------------------
  // Popularity Intent
  // -----------------------------
  if (
    text.includes("popular") ||
    text.includes("trending")
  ) {
    filters.sortHint = "popularity";
  }

  return filters;
}

function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

module.exports = analyzeQuery;