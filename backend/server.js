const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { validateEnv, PORT, CLIENT_URL, NODE_ENV } = require('./config/env');
const connectDB = require('./config/db');
const { ensureCollection } = require('./vector/qdrantCollection');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const searchRoutes = require('./routes/searchRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const historyRoutes = require('./routes/historyRoutes');

validateEnv();

const app = express();

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (NODE_ENV !== 'test') {
  app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'CineVerse AI API is running', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  try {
    await ensureCollection();
  } catch (err) {
    console.error(`[qdrant] Failed to ensure collection on startup: ${err.message}`);
    console.error('[qdrant] Make sure Qdrant is running and QDRANT_URL is correct.');
  }

  app.listen(PORT, () => {
    console.log(`[server] CineVerse AI API listening on port ${PORT} (${NODE_ENV})`);
  });
}

start();

module.exports = app;
