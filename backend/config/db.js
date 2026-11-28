// ==========================================
// DATABASE CONNECTION (Mongoose → MongoDB)
// ==========================================

const mongoose = require('mongoose');
const dns = require('dns');

// Use reliable public DNS to prevent querySrv ECONNREFUSED on restricted networks
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // fallback to system DNS if setting fails
}

// Connect to MongoDB using the URI from .env
// Why async/await: connecting is asynchronous, we need to wait for it
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    // In production, keep server alive so healthcheck passes and retry in 5s
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
