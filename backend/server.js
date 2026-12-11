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

// CORS: allow the React frontend (CLIENT_URL) or any client to call this API
const allowedOrigin = process.env.CLIENT_URL || '*';
app.use(cors({
  origin: allowedOrigin === '*' ? true : [allowedOrigin, 'http://localhost:5173'],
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

// Order routes
app.use('/api/orders', require('./routes/orderRoutes'));

// --- START SERVER ---

const PORT = process.env.PORT || 5000;

// Start listening immediately so cloud healthchecks succeed
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Connect to MongoDB
connectDB();
