// server/config/db.js (Updated for SQLite3 with high-value Indian property data)

const Database = require('better-sqlite3');
const path = require('path');

// Connect to or create the database file
const db = new Database(path.join(__dirname, '..', 'livefind.db'));

// Function to initialize the properties table if it doesn't exist
function initDatabase() {
    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS properties (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            address TEXT NOT NULL,
            city TEXT NOT NULL,
            price INTEGER NOT NULL,
            bedrooms INTEGER,
            bathrooms REAL,
            status TEXT DEFAULT 'Active',
            last_updated TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `;
    db.exec(createTableSQL);
    console.log("SQLite Database and properties table ensured.");
    
    // Insert test data if the table is empty (ensures data is not duplicated on restart)
    const checkData = db.prepare('SELECT COUNT(*) AS count FROM properties').get();
    
    // 🌟 UPDATED PROPERTIES ARRAY WITH REALISTIC INDIAN METRO PRICES 🌟
    if (checkData.count === 0) {
        const insertStmt = db.prepare(`
            INSERT INTO properties (address, city, price, bedrooms, bathrooms)
            VALUES (?, ?, ?, ?, ?)
        `);
        const properties = [
            // Price: 2.5 Crore (2,50,00,000)
            ['101 Orchid Apt', 'Mumbai', 25000000, 3, 3.0],    
            // Price: 1.8 Crore (1,80,00,000)
            ['45 Defence Colony', 'Delhi', 18000000, 4, 3.5],    
            // Price: 1.25 Crore (1,25,00,000)
            ['78 Banjara Hills', 'Hyderabad', 12500000, 2, 2.0],  
            // Price: 95 Lakh (95,00,000)
            ['20 Whitefield Rd', 'Bangalore', 9500000, 3, 2.0],  
            // Price: 75 Lakh (75,00,000) - The new floor minimum
            ['5 Salt Lake Sector', 'Kolkata', 7500000, 2, 1.5],   
            // Price: 4.5 Crore (4,50,00,000)
            ['3 Marina Beach View', 'Chennai', 45000000, 4, 4.0], 
        ];
        db.transaction((props) => {
            for (const prop of props) {
                insertStmt.run(prop);
            }
        })(properties);
        console.log("Inserted initial test data into SQLite.");
    }
}

initDatabase(); // Run the initialization function immediately

// Export simple query functions
const query = (sql, params = []) => {
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
        return db.prepare(sql).all(params);
    } else {
        return db.prepare(sql).run(params);
    }
};

module.exports = {
    query,
};