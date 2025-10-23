// server/routes/propertyRoutes.js
const express = require('express');
const { getProperties, updatePropertyStatus } = require('../controllers/propertyController');

const router = express.Router();

// GET: /api/properties?city=...
router.get('/', getProperties);

// PUT: /api/properties/:id (Simulated update endpoint)
router.put('/:id', updatePropertyStatus); 

module.exports = router;