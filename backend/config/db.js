const mongoose = require('mongoose');
const { MONGO_URI } = require('./env');

async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(MONGO_URI);
    console.log(`[mongo] Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error(`[mongo] Connection error: ${err.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;
