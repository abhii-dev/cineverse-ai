require('dotenv').config();
const path = require('path');
const fs = require('fs');
const { v5: uuidv5 } = require('uuid');

const { recreateCollection } = require('../vector/qdrantCollection');
const { upsertPoints, countPoints } = require('../vector/qdrantVectorStore');
const { generateEmbeddings } = require('../services/mistralService');
const buildEmbeddingText = require('../embeddings/buildEmbeddingText');

// Fixed namespace so the same media "id" string always maps to the same UUID,
// making re-seeding idempotent (upserts overwrite instead of duplicating).
const NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

const BATCH_SIZE = 16;

function chunk(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

async function seed() {
  const dataPath = path.join(__dirname, '..', 'data', 'media.json');
  const raw = fs.readFileSync(dataPath, 'utf-8');
  const items = JSON.parse(raw);

  console.log(`[seed] Loaded ${items.length} media items from media.json`);

  console.log('[seed] Recreating Qdrant collection...');
  await recreateCollection();

  const batches = chunk(items, BATCH_SIZE);
  let processed = 0;

  for (const batch of batches) {
    const texts = batch.map(buildEmbeddingText);
    console.log(`[seed] Generating embeddings for batch (${texts.length} items)...`);
    const vectors = await generateEmbeddings(texts);

    const points = batch.map((item, idx) => ({
      // id: uuidv5(item.id, NAMESPACE),
      id: (() => {
      console.log("Generating UUID for:", item.id);
      const id = uuidv5(String(item.id), NAMESPACE);
      console.log("Generated:", id);
      return id;
    })(),
      vector: vectors[idx],
      payload: {
        externalId: item.id,
        title: item.title,
        type: item.type,
        year: item.year,
        genres: item.genres || [],
        overview: item.overview,
        cast: item.cast || [],
        director: item.director || '',
        studio: item.studio || '',
        runtime: item.runtime || null,
        rating: item.rating || null,
        language: item.language || '',
        keywords: item.keywords || [],
      },
    }));

    console.log("First generated UUID:", points[0].id);
    console.log("First point:", JSON.stringify(points[0], null, 2));

    await upsertPoints(points);
    processed += batch.length;
    console.log(`[seed] Upserted ${processed}/${items.length} items into Qdrant`);
  }

  const total = await countPoints();
  console.log(`[seed] Done. Qdrant collection now contains ${total} points.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] Fatal error while seeding:', err.message);
  if (err.response?.data) {
    console.error(JSON.stringify(err.response.data, null, 2));
  }
  process.exit(1);
});
