// ==========================================
// EXPRESS SERVER ENTRY POINT
// TP4 - DZ ElectroStore Backend
// ==========================================

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables from .env file BEFORE anything else
dotenv.config();

const app = express();

// --- MIDDLEWARE ---

// Parse incoming JSON request bodies
app.use(express.json());

// CORS: allow the React frontend (CLIENT_URL) to call this API
// Why: browsers block requests from a different origin by default
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));

// --- ROUTES ---

// Health check endpoint to verify the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DZ ElectroStore API is running' });
});

// Product routes
app.use('/api/products', require('./routes/productRoutes'));

// Auth routes
app.use('/api/auth', require('./routes/authRoutes'));

// --- START SERVER ---

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start listening
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
