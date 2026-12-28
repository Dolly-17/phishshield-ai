require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import routes
const authRoutes = require('./routes/auth');
const scanRoutes = require('./routes/scan');
const adminRoutes = require('./routes/admin'); // <-- IMPORT ADMIN ROUTES

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/admin', adminRoutes); // <-- MOUNT ADMIN ROUTES

app.get('/', (req, res) => {
  res.json({ message: 'AI Phishing Detection Backend is Running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});