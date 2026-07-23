const { qdrantClient } = require('../config/qdrant');
const { QDRANT_COLLECTION } = require('../config/env');

const VECTOR_SIZE = 1024; // mistral-embed output dimension

/**
 * Create the Qdrant collection if it doesn't already exist, with
 * payload indexes for metadata filtering (genre, type, year, rating, runtime, language).
 */
async function ensureCollection() {
  try {
    await qdrantClient.get(`/collections/${QDRANT_COLLECTION}`);
    console.log(`[qdrant] Collection "${QDRANT_COLLECTION}" already exists.`);
  } catch (err) {
    if (err.response && err.response.status === 404) {
      console.log(`[qdrant] Creating collection "${QDRANT_COLLECTION}"...`);
      await qdrantClient.put(`/collections/${QDRANT_COLLECTION}`, {
        vectors: {
          size: VECTOR_SIZE,
          distance: 'Cosine',
        },
      });
      await createPayloadIndexes();
      console.log(`[qdrant] Collection created.`);
    } else {
      throw err;
    }
  }
}

async function createPayloadIndexes() {
  const fields = [
    { field_name: 'type', field_schema: 'keyword' },
    { field_name: 'genres', field_schema: 'keyword' },
    { field_name: 'year', field_schema: 'integer' },
    { field_name: 'rating', field_schema: 'float' },
    { field_name: 'runtime', field_schema: 'integer' },
    { field_name: 'language', field_schema: 'keyword' },
  ];

  for (const field of fields) {
    try {
      await qdrantClient.put(`/collections/${QDRANT_COLLECTION}/index`, field);
    } catch (err) {
      console.warn(`[qdrant] Could not create index for ${field.field_name}: ${err.message}`);
    }
  }
}

async function recreateCollection() {
  try {
    await qdrantClient.delete(`/collections/${QDRANT_COLLECTION}`);
  } catch (err) {
    // ignore if it didn't exist
  }
  await qdrantClient.put(`/collections/${QDRANT_COLLECTION}`, {
    vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
  });
  await createPayloadIndexes();
}

module.exports = { ensureCollection, recreateCollection, VECTOR_SIZE };
