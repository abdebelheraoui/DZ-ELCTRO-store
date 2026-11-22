// ==========================================
// DATABASE CONNECTION (Mongoose → MongoDB)
// ==========================================

const mongoose = require('mongoose');

// Connect to MongoDB using the URI from .env
// Why async/await: connecting is asynchronous, we need to wait for it
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1); // Stop the server if DB fails
  }
};

module.exports = connectDB;
