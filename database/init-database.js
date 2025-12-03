// Database initialization script for Admin Employee Dashboard
// Creates SQLite database and populates with schema and seed data

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'admin-employee.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');
const SEED_DATA_PATH = path.join(__dirname, 'seed-data.sql');

function initializeDatabase() {
    console.log('Initializing Admin Employee Dashboard database...');
    
    // Check if database exists and skip initialization if it does
    if (fs.existsSync(DB_PATH)) {
        console.log('Database already exists, skipping initialization');
        const db = new Database(DB_PATH);
        const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
        console.log(`Using existing database with ${tables.length} tables`);
        db.close();
        return;
    }
    
    // Create new database
    const db = new Database(DB_PATH);
    console.log('Created new database file');
    
    try {
        // Read and execute schema
        const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
        db.exec(schema);
        console.log('Database schema created successfully');
        
        // Read and execute seed data
        const seedData = fs.readFileSync(SEED_DATA_PATH, 'utf8');
        db.exec(seedData);
        console.log('Seed data inserted successfully');
        
        // Verify database creation
        const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
        console.log(`Database initialized with ${tables.length} tables:`);
        tables.forEach(table => console.log(`  - ${table.name}`));
        
        // Show some sample data
        const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get();
        const tripCount = db.prepare("SELECT COUNT(*) as count FROM trips").get();
        const expenseCount = db.prepare("SELECT COUNT(*) as count FROM expenses").get();
        
        console.log('\nSample data counts:');
        console.log(`  - Users: ${userCount.count}`);
        console.log(`  - Trips: ${tripCount.count}`);
        console.log(`  - Expenses: ${expenseCount.count}`);
        
    } catch (error) {
        console.error('Error initializing database:', error);
        throw error;
    } finally {
        db.close();
    }
    
    console.log('\nDatabase initialization completed successfully!');
    console.log(`Database file: ${DB_PATH}`);
}

// Run initialization if this script is executed directly
if (require.main === module) {
    try {
        initializeDatabase();
    } catch (error) {
        console.error('Failed to initialize database:', error);
        process.exit(1);
    }
}

module.exports = { initializeDatabase, DB_PATH };