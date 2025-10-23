// server/server.js
const express = require('express');
const http = require('http');
const path = require('path');
const propertyRoutes = require('./routes/propertyRoutes');
const { initSocketServer } = require('./services/realTimeService');

// Load environment variables from .env file
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json()); // Allows parsing of JSON request bodies

// ⚠️ CORS Setup for development/testing
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*'); // Allows all origins
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    next();
});

// Serve static front-end files (Assuming front-end is in the 'client' folder)
app.use(express.static(path.join(__dirname, '..', 'client')));

// API Routes
app.use('/api/properties', propertyRoutes);
// Authentication routes would go here (e.g., app.use('/api/auth', authRoutes);)

// Create HTTP server for Socket.IO
const server = http.createServer(app);

// Initialize Socket.IO
initSocketServer(server);

// Start the server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Access the website at: http://localhost:${PORT}`);
});