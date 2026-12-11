const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/api', (req, res) => res.json({ message: "Shubh's Botanical Store API is running", version: '3.0' }));

// Serve plant and editorial images
app.use('/images', express.static(path.join(__dirname, 'images')));

// Serve React build if present, otherwise fallback to static root
const clientDist = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  app.use(express.static(path.join(__dirname)));
}

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

async function startServer() {
  try {
    const db = require('./config/db');
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();
    const port = Number(process.env.PORT) || 5000;
    app.listen(port, () => console.log(`Shubh's Botanical Store running at http://localhost:${port}`));
  } catch (error) {
    console.error('Could not connect to MySQL:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
