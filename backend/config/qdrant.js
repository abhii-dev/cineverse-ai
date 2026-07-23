const axios = require('axios');
const { QDRANT_URL, QDRANT_API_KEY } = require('./env');

const qdrantClient = axios.create({
  baseURL: QDRANT_URL,
  headers: {
    'Content-Type': 'application/json',
    ...(QDRANT_API_KEY ? { 'api-key': QDRANT_API_KEY } : {}),
  },
  timeout: 30000,
});

async function checkQdrantHealth() {
  try {
    const res = await qdrantClient.get('/healthz');
    return res.status === 200;
  } catch (err) {
    console.error(`[qdrant] Health check failed: ${err.message}`);
    return false;
  }
}

module.exports = { qdrantClient, checkQdrantHealth };
