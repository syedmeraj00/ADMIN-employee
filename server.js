// Express server with SQLite database
const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const { initDatabase } = require('./database/init-db.js');

const app = express();

// Initialize database
try {
  initDatabase();
  console.log('Database initialized');
} catch (error) {
  console.error('Database initialization failed:', error);
}

const db = new Database(path.join(__dirname, 'database/admin-employee.db'));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json());
// Serve static files from dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// KPIs endpoint
app.get('/api/kpis', async (req, res) => {
  try {
    const trips = db.prepare('SELECT * FROM trips').all();
    const expenses = db.prepare('SELECT * FROM expenses').all();
    
    const kpis = {
      trips: trips.length,
      totalSpend: expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0),
      airfare: expenses.filter(e => e.category === 'airfare').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      hotels: expenses.filter(e => e.category === 'hotel').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      cars: expenses.filter(e => e.category === 'transport').reduce((sum, exp) => sum + (exp.amount || 0), 0),
      travelers: new Set(trips.map(t => t.requester)).size,
      destinations: new Set(trips.map(t => t.destination)).size,
      avgPlanBook: '14 days',
      avgApproval: '2 days'
    };
    
    res.json(kpis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Trips endpoints
app.get('/api/trips', (req, res) => {
  try {
    const trips = db.prepare('SELECT * FROM trips ORDER BY created_at DESC').all();
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/trips', (req, res) => {
  try {
    const stmt = db.prepare(`INSERT INTO trips (id, requester, department, destination, start_date, end_date, purpose, cost_estimate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const result = stmt.run(req.body.id, req.body.requester, req.body.department, req.body.destination, req.body.start_date, req.body.end_date, req.body.purpose, req.body.cost_estimate, req.body.status || 'pending');
    res.json({ success: true, id: req.body.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Expenses endpoints
app.get('/api/expenses', (req, res) => {
  try {
    const expenses = db.prepare('SELECT * FROM expenses ORDER BY date DESC').all();
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/expenses', (req, res) => {
  try {
    const stmt = db.prepare(`INSERT INTO expenses (id, trip_id, employee_id, amount, category, date, submitted, flagged) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const result = stmt.run(req.body.id, req.body.trip_id, req.body.employee_id, req.body.amount, req.body.category, req.body.date, req.body.submitted || 0, req.body.flagged || 0);
    res.json({ success: true, id: req.body.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Analytics endpoints
app.get('/api/analytics/trip-frequency', (req, res) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const trips = db.prepare('SELECT * FROM trips').all();
    const now = new Date();
    const monthsData = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthTrips = trips.filter(trip => {
        const tripDate = new Date(trip.start_date || trip.created_at);
        return tripDate.getMonth() === date.getMonth();
      });
      
      monthsData.push({
        month: date.toLocaleDateString('en', { month: 'short' }),
        count: monthTrips.length
      });
    }
    
    res.json(monthsData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/analytics/top-destinations', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const trips = db.prepare('SELECT * FROM trips').all();
    const destinations = {};
    
    trips.forEach(trip => {
      if (trip.destination) {
        destinations[trip.destination] = (destinations[trip.destination] || 0) + 1;
      }
    });
    
    const result = Object.entries(destinations)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([label, value]) => ({ label, value }));
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Documents endpoints
app.get('/api/documents', (req, res) => {
  try {
    const docs = db.prepare('SELECT * FROM documents ORDER BY uploaded_at DESC').all();
    res.json(docs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/documents', (req, res) => {
  try {
    const stmt = db.prepare(`INSERT INTO documents (id, employee_id, trip_id, type, filename, data_url, expiry, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const result = stmt.run(req.body.id, req.body.employee_id, req.body.trip_id, req.body.type, req.body.filename, req.body.data_url, req.body.expiry, req.body.notes);
    res.json({ success: true, id: req.body.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Policies endpoints
app.get('/api/policies', (req, res) => {
  try {
    const policies = db.prepare('SELECT * FROM policies ORDER BY created_at DESC').all();
    res.json(policies.map(p => ({ ...p, meta: JSON.parse(p.meta || '{}'), rules: JSON.parse(p.rules || '{}') })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/policies', (req, res) => {
  try {
    const stmt = db.prepare(`INSERT INTO policies (id, meta, rules) VALUES (?, ?, ?)`);
    const result = stmt.run(req.body.id, JSON.stringify(req.body.meta), JSON.stringify(req.body.rules));
    res.json({ success: true, id: req.body.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Risk/Advisories endpoints
app.get('/api/advisories', (req, res) => {
  try {
    const advisories = db.prepare('SELECT * FROM advisories ORDER BY created_at DESC').all();
    res.json(advisories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/advisories', (req, res) => {
  try {
    const stmt = db.prepare(`INSERT INTO advisories (id, dest_id, title, type, severity, description) VALUES (?, ?, ?, ?, ?, ?)`);
    const result = stmt.run(req.body.id, req.body.dest_id, req.body.title, req.body.type, req.body.severity, req.body.description);
    res.json({ success: true, id: req.body.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Catch-all handler for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is busy, trying ${PORT + 1}`);
    app.listen(PORT + 1, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT + 1}`);
    });
  }
});