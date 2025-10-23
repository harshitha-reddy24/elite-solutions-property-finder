// server/controllers/propertyController.js (Updated for SQLite3)
const db = require('../config/db');
const { emitUpdate } = require('../services/realTimeService');

/**
 * Fetches properties based on search filters (location, price, beds).
 */
const getProperties = async (req, res) => {
    const { city, minPrice, maxPrice, bedrooms } = req.query;
    
    let queryText = 'SELECT * FROM properties WHERE status = ?';
    const params = ['Active'];

    // Dynamically build the SQL query
    if (city) {
        queryText += ` AND city LIKE ?`;
        params.push(`%${city}%`); // Use LIKE for text search
    }
    if (minPrice) {
        queryText += ` AND price >= ?`;
        params.push(minPrice);
    }
    if (maxPrice) {
        queryText += ` AND price <= ?`;
        params.push(maxPrice);
    }
    if (bedrooms) {
        queryText += ` AND bedrooms >= ?`;
        params.push(bedrooms);
    }

    queryText += ' ORDER BY last_updated DESC LIMIT 20'; 

    try {
        const rows = db.query(queryText, params);
        res.json(rows);
    } catch (error) {
        console.error('Database query error:', error);
        res.status(500).json({ message: 'Error fetching properties' });
    }
};

/**
 * Simulates updating a property's price or status, then sends a real-time notification.
 */
const updatePropertyStatus = async (req, res) => {
    const { id } = req.params;
    const { newStatus, newPrice } = req.body;
    
    try {
        const updateText = `
            UPDATE properties SET status = ?, price = ?, last_updated = CURRENT_TIMESTAMP
            WHERE id = ?;
        `;
        db.query(updateText, [newStatus, newPrice, id]);

        // Fetch the updated row to send in the real-time update
        const updatedProperty = db.query('SELECT * FROM properties WHERE id = ?', [id])[0];

        if (!updatedProperty) {
            return res.status(404).json({ message: 'Property not found' });
        }

        // 🌟 REAL-TIME PUSH LOGIC 🌟
        let eventName = 'statusUpdate';
        if (newStatus === 'Under Contract') {
            eventName = 'underContract';
        } else if (newPrice) {
            eventName = 'priceUpdate';
        }
        
        emitUpdate(eventName, updatedProperty); 

        res.json(updatedProperty);
    } catch (error) {
        console.error('Error updating property status:', error);
        res.status(500).json({ message: 'Error updating property' });
    }
};

module.exports = {
    getProperties,
    updatePropertyStatus,
};