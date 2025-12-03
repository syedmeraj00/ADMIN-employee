const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'admin-employee.db');

function initDatabase() {
  const db = new Database(DB_PATH);
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      requester TEXT NOT NULL,
      department TEXT,
      destination TEXT NOT NULL,
      start_date TEXT,
      end_date TEXT,
      purpose TEXT,
      cost_estimate REAL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      trip_id TEXT,
      employee_id TEXT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      submitted BOOLEAN DEFAULT 0,
      flagged BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      role TEXT DEFAULT 'employee',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      trip_id TEXT,
      type TEXT NOT NULL,
      filename TEXT NOT NULL,
      data_url TEXT,
      expiry TEXT,
      notes TEXT,
      signed BOOLEAN DEFAULT 0,
      verified BOOLEAN DEFAULT 0,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS policies (
      id TEXT PRIMARY KEY,
      meta TEXT NOT NULL,
      rules TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS advisories (
      id TEXT PRIMARY KEY,
      dest_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      severity TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      budget REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Database initialized successfully');
  db.close();
}

if (require.main === module) {
  initDatabase();
}

module.exports = { initDatabase };