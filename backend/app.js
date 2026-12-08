const express = require('express');
const cors = require('cors');
const { connectDB } = require('./src/config/db');
const store = require('./src/services/store');

const app = express();

// Cross-Origin Resource Sharing
app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure database connection is resolved before handling API routes (serverless-safe)
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

// Mount API Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/listings', require('./src/routes/listingRoutes'));
app.use('/api/swaps', require('./src/routes/swapRoutes'));
app.use('/api/chat', require('./src/routes/chatRoutes'));
app.use('/api/calculator', require('./src/routes/calculatorRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));

// Health check and system info endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    mode: store.isConnected() ? 'MongoDB Connected' : 'Resilient Dual-Mode (In-Memory/Seeded)',
    environment: process.env.VERCEL ? 'Vercel Serverless' : process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Root welcome
app.get('/', (req, res) => {
  res.json({
    message: '🌿 Clothing Exchange & Swap Marketplace API is live',
    version: '1.0.0',
    documentation: '/api/health'
  });
});

// Centralized error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
