const Media = require("../models/Media");

async function filterMovies(filters, limit = 100) {
  const query = {};

  if (filters.genres) {
    query.genres = {
      $all: filters.genres,
    };
  }

  if (filters.year) {
    query.year = filters.year;
  }

  if (filters.runtime) {
    query.runtime = filters.runtime;
  }

  if (filters.rating) {
    query.rating = filters.rating;
  }

  if (filters.director) {
    query.director = filters.director;
  }

  const movies = await Media.find(query)
    .select("_id tmdbId title genres year runtime rating director")
    .limit(limit)
    .lean();

  return movies;
}

module.exports = filterMovies;