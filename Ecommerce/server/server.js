// server/server.js
// Main entry point for the CodeAlpha E-commerce backend

const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const seedProducts = require('./seed/seedProducts');

// Route imports
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

// ------------------ Middleware ------------------
app.use(cors());
app.use(express.json()); // parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// ------------------ API Routes ------------------
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Simple health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

// ------------------ Serve Frontend ------------------
// Serve the static client (HTML/CSS/JS) folder
const clientPath = path.join(__dirname, '..', 'client');
app.use(express.static(clientPath));

// Serve uploaded images if any are added later
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Fallback: send index.html for any non-API route (simple multi-page app,
// each HTML file is still served directly by express.static above; this
// only catches unknown paths so refreshing on client-side routes still works)
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) return next();
  res.sendFile(path.join(clientPath, 'index.html'));
});

// ------------------ Error Handler ------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server', error: err.message });
});

const PORT = process.env.PORT || 5000;

// ------------------ Start Server ------------------
const startServer = async () => {
  await connectDB();
  await seedProducts(false); // auto-seed dummy products if collection is empty

  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`Visit: http://localhost:${PORT}`);
  });
};

startServer();
