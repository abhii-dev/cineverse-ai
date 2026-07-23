require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/db");
const tmdbService = require("../services/tmdbService");
const Media = require("../models/Media");

async function buildMovieDocument(movieId) {
  try {
    const details = await tmdbService.getCompleteMovie(movieId);

    const director =
      details.credits?.crew?.find(
        (person) => person.job === "Director"
      )?.name || "";

    const cast =
      details.credits?.cast
        ?.slice(0, 10)
        ?.map((actor) => actor.name) || [];

    const keywords =
      details.keywords?.keywords?.map((k) => k.name) || [];

    return {
      tmdbId: details.id,

      title: details.title,

      type: "movie",

      overview: details.overview,

      genres: details.genres.map((g) => g.name),

      keywords,

      director,

      cast,

      studio:
        details.production_companies.length > 0
          ? details.production_companies[0].name
          : "",

      language: details.original_language,

      runtime: details.runtime,

      rating: details.vote_average,

      poster: details.poster_path
        ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
        : "",

      backdrop: details.backdrop_path
        ? `https://image.tmdb.org/t/p/original${details.backdrop_path}`
        : "",

      releaseDate: details.release_date
        ? new Date(details.release_date)
        : null,

      year: details.release_date
        ? Number(details.release_date.substring(0, 4))
        : null,

      popularity: details.popularity,

      voteCount: details.vote_count,

      status: details.status,

      tagline: details.tagline,

      collection: details.belongs_to_collection
        ? details.belongs_to_collection.name
        : "",

      embeddingStatus: false,
    };
  } catch (err) {
    console.log(`❌ Failed : ${movieId}`);
    return null;
  }
}

async function main() {
  await connectDB();

  let inserted = 0;

  // Fetch first 5 pages (100 movies)
  for (let page = 1; page <= 5; page++) {
    console.log(`\n============================`);
    console.log(`Fetching Page ${page}`);
    console.log(`============================`);

    const response = await tmdbService.getPopularMovies(page);

    for (const movie of response.results) {
      const exists = await Media.findOne({
        tmdbId: movie.id,
      });

      if (exists) {
        console.log(`⏩ Skipped : ${movie.title}`);
        continue;
      }

      const media = await buildMovieDocument(movie.id);

      if (!media) continue;

      await Media.create(media);

      inserted++;

      console.log(`✅ Inserted : ${media.title}`);
    }
  }

  console.log("\n==================================");
  console.log(`Finished! Inserted ${inserted} movies.`);
  console.log("==================================");

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
});