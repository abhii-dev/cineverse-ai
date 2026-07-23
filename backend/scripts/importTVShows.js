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

async function fetchTVDetailsWithRetry(tvId, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await tmdbService.getCompleteTVShow(tvId);
    } catch (error) {
      console.log(
        `⚠️ Retry ${attempt}/${retries} for TV ID ${tvId}`
      );

      if (attempt === retries) {
        throw error;
      }

      await sleep(2000);
    }
  }
}

async function importTVShows() {
  await connectDB();

  console.log("✅ Connected to MongoDB");
  console.log(`🚀 Importing TV Shows Pages ${startPage} → ${endPage}\n`);

  let totalImported = 0;
  let totalSkipped = 0;
  let totalFailed = 0;
  let totalFailedPages = 0;

  for (let page = startPage; page <= endPage; page++) {
    try {
      console.log("========================================");
      console.log(`📺 Fetching Page ${page}/${endPage}`);
      console.log("========================================");

      const data = await tmdbService.getPopularTVShows(page);

      let pageImported = 0;
      let pageSkipped = 0;
      let pageFailed = 0;

      for (const tv of data.results) {
        try {
          const exists = await Media.findOne({
            tmdbId: tv.id,
          });

          if (exists) {
            pageSkipped++;
            totalSkipped++;

            console.log(`⏩ Skipped: ${tv.name}`);

            continue;
          }

          const details = await fetchTVDetailsWithRetry(tv.id);

          await Media.create({
            tmdbId: details.id,

            title: details.name,

            type: "tv",

            overview: details.overview,

            genres:
              details.genres?.map(g => g.name) || [],

            keywords:
              details.keywords?.results?.map(k => k.name) || [],

            director:
              details.created_by
                ?.map(person => person.name)
                .join(", ") || "",

            cast:
              details.credits?.cast
                ?.slice(0, 10)
                .map(actor => actor.name) || [],

            studio:
              details.networks?.[0]?.name || "",

            language:
              details.original_language,

            runtime:
              details.episode_run_time?.[0] || null,

            rating:
              details.vote_average,

            poster:
              details.poster_path,

            backdrop:
              details.backdrop_path,

            releaseDate:
              details.first_air_date,

            year:
              details.first_air_date
                ? Number(
                    details.first_air_date.substring(0, 4)
                  )
                : null,

            popularity:
              details.popularity,

            voteCount:
              details.vote_count,

            status:
              details.status,

            tagline:
              details.tagline,

            movieCollection: "",

            embeddingStatus: false,
          });

          pageImported++;
          totalImported++;

          console.log(`✅ Imported: ${details.name}`);
        } catch (tvError) {
          pageFailed++;
          totalFailed++;

          console.error(
            `❌ Failed TV Show "${tv.name}": ${tvError.message}`
          );
        }
      }

      console.log("");
      console.log("Page Summary");
      console.log("--------------------------");
      console.log(`Imported : ${pageImported}`);
      console.log(`Skipped  : ${pageSkipped}`);
      console.log(`Failed   : ${pageFailed}`);
      console.log("--------------------------");
      console.log("");

      await sleep(1000);
          } catch (pageError) {
      totalFailedPages++;

      console.error(
        `❌ Failed to fetch page ${page}: ${pageError.message}`
      );

      await sleep(5000);

      continue;
    }
  }

  console.log("\n========================================");
  console.log("🎉 TV SHOW IMPORT COMPLETED");
  console.log("========================================");
  console.log(`Pages Processed : ${endPage - startPage + 1}`);
  console.log(`TV Imported     : ${totalImported}`);
  console.log(`TV Skipped      : ${totalSkipped}`);
  console.log(`TV Failed       : ${totalFailed}`);
  console.log(`Failed Pages    : ${totalFailedPages}`);
  console.log("========================================");

  await mongoose.connection.close();

  console.log("✅ MongoDB connection closed");

  process.exit(0);
}

importTVShows().catch(async err => {
  console.error("\n❌ Fatal Error");
  console.error(err);

  await mongoose.connection.close();

  process.exit(1);
});