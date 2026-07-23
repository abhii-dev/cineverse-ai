require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const tmdbService = require("../services/tmdbService");
const Media = require("../models/Media");

const startPage = parseInt(process.argv[2]) || 1;
const endPage = parseInt(process.argv[3]) || startPage;

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function importMovies() {
  await connectDB();

  console.log("✅ Connected to MongoDB");
  console.log(`🚀 Importing pages ${startPage} → ${endPage}\n`);

  let totalImported = 0;
  let totalSkipped = 0;
  let totalFailedPages = 0;

  for (let page = startPage; page <= endPage; page++) {
    try {
      console.log("========================================");
      console.log(`📥 Fetching Page ${page}/${endPage}`);
      console.log("========================================");

      const data = await tmdbService.getPopularMovies(page);

      let pageImported = 0;
      let pageSkipped = 0;

      for (const movie of data.results) {
        try {
          const exists = await Media.findOne({ tmdbId: movie.id });

          if (exists) {
            pageSkipped++;
            totalSkipped++;
            console.log(`⏩ Skipped: ${movie.title}`);
            continue;
          }

          const details = await tmdbService.getCompleteMovie(movie.id);

          await Media.create({
            tmdbId: details.id,
            title: details.title,
            type: "movie",
            overview: details.overview,
            genres: details.genres.map(g => g.name),
            keywords:
              details.keywords?.keywords?.map(k => k.name) || [],
            director:
              details.credits?.crew?.find(c => c.job === "Director")?.name || "",
            cast:
              details.credits?.cast?.slice(0, 10).map(c => c.name) || [],
            studio:
              details.production_companies?.[0]?.name || "",
            language: details.original_language,
            runtime: details.runtime,
            rating: details.vote_average,
            poster: details.poster_path,
            backdrop: details.backdrop_path,
            releaseDate: details.release_date,
            year: details.release_date
              ? Number(details.release_date.substring(0, 4))
              : null,
            popularity: details.popularity,
            voteCount: details.vote_count,
            status: details.status,
            tagline: details.tagline,

            // Change this if your schema still uses "collection"
            movieCollection:
              details.belongs_to_collection?.name || "",

            embeddingStatus: false,
          });

          pageImported++;
          totalImported++;

          console.log(`✅ Imported: ${details.title}`);
        } catch (movieError) {
          console.error(
            `❌ Failed movie "${movie.title}": ${movieError.message}`
          );
        }
      }

      console.log("\nPage Summary");
      console.log("--------------------------");
      console.log(`Imported : ${pageImported}`);
      console.log(`Skipped  : ${pageSkipped}`);
      console.log("--------------------------\n");

      // Small delay before next page
      await sleep(1000);

    } catch (pageError) {
      totalFailedPages++;
      console.error(
        `❌ Failed to fetch page ${page}: ${pageError.message}`
      );

      // Wait a little longer before trying the next page
      await sleep(5000);
      continue;
    }
  }

  console.log("\n========================================");
  console.log("🎉 IMPORT COMPLETED");
  console.log("========================================");
  console.log(`Pages Processed : ${endPage - startPage + 1}`);
  console.log(`Movies Imported : ${totalImported}`);
  console.log(`Movies Skipped  : ${totalSkipped}`);
  console.log(`Failed Pages    : ${totalFailedPages}`);
  console.log("========================================");

  await mongoose.connection.close();
  console.log("✅ MongoDB connection closed");

  process.exit(0);
}

importMovies().catch(async (err) => {
  console.error("\n❌ Fatal Error");
  console.error(err);

  await mongoose.connection.close();
  process.exit(1);
});