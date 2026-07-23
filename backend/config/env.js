require('dotenv').config();

const required = ['MONGO_URI', 'JWT_SECRET', 'MISTRAL_API_KEY', 'QDRANT_URL'];

function validateEnv() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.warn(
      `[env] Warning: missing environment variables: ${missing.join(', ')}. ` +
        'The app may not function correctly until these are set in your .env file.'
    );
  }
}

module.exports = {
  validateEnv,
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/cineverse_ai',
  JWT_SECRET: process.env.JWT_SECRET || 'insecure_dev_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  MISTRAL_API_KEY: process.env.MISTRAL_API_KEY || '',
  MISTRAL_EMBED_MODEL: process.env.MISTRAL_EMBED_MODEL || 'mistral-embed',
  MISTRAL_CHAT_MODEL: process.env.MISTRAL_CHAT_MODEL || 'mistral-large-latest',
  MISTRAL_BASE_URL: process.env.MISTRAL_BASE_URL || 'https://api.mistral.ai/v1',
  QDRANT_URL: process.env.QDRANT_URL || 'http://localhost:6333',
  QDRANT_API_KEY: process.env.QDRANT_API_KEY || '',
  QDRANT_COLLECTION: process.env.QDRANT_COLLECTION || 'cineverse_media',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  RAG_TOP_K: parseInt(process.env.RAG_TOP_K, 10) || 8,
};
