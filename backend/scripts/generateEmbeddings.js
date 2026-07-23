require("dotenv").config();

const mongoose = require("mongoose");
const { v5: uuidv5 } = require("uuid");

const connectDB = require("../config/db");
const Media = require("../models/Media");

const buildEmbeddingText = require("../embeddings/buildEmbeddingText");
const { generateEmbeddings } = require("../services/mistralService");

const { upsertPoints } = require("../vector/qdrantVectorStore");

const NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

const BATCH_SIZE = 16;

function chunk(array, size) {
  const batches = [];

  for (let i = 0; i < array.length; i += size) {
    batches.push(array.slice(i, i + size));
  }

  return batches;
}

async function main() {
  await connectDB();

  const movies = await Media.find({
    embeddingStatus: false,
  });

  console.log(`Found ${movies.length} movies to embed.`);

  if (movies.length === 0) {
    console.log("Everything is already embedded.");
    process.exit(0);
  }

  const batches = chunk(movies, BATCH_SIZE);

  let processed = 0;

  for (const batch of batches) {
    console.log(
      `Generating embeddings for batch (${batch.length} movies)...`
    );

    const texts = batch.map(buildEmbeddingText);

    const vectors = await generateEmbeddings(texts);

    const points = batch.map((movie, index) => ({
      id: uuidv5(movie._id.toString(), NAMESPACE),

      vector: vectors[index],

      payload: {
        mongoId: movie._id.toString(),

        tmdbId: movie.tmdbId,

        title: movie.title,

        type: movie.type,

        year: movie.year,

        genres: movie.genres,

        overview: movie.overview,

        cast: movie.cast,

        director: movie.director,

        studio: movie.studio,

        runtime: movie.runtime,

        rating: movie.rating,

        language: movie.language,

        keywords: movie.keywords,
      },
    }));

    await upsertPoints(points);

    const ids = batch.map((m) => m._id);

    await Media.updateMany(
      {
        _id: {
          $in: ids,
        },
      },
      {
        $set: {
          embeddingStatus: true,
        },
      }
    );

    processed += batch.length;

    console.log(`Embedded ${processed}/${movies.length}`);
  }

  console.log("\n====================================");
  console.log("Embedding completed successfully.");
  console.log("====================================");

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
});