// Simple JSON file database service
const fs = require('fs');
const path = require('path');

class JsonDatabase {
  constructor() {
    this.dataDir = path.join(__dirname, '../data');
    this.ensureDataFiles();
  }

  ensureDataFiles() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    
    const files = ['trips.json', 'expenses.json', 'users.json'];
    files.forEach(file => {
      const filePath = path.join(this.dataDir, file);
      if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([]));
      }
    });
  }

  readFile(filename) {
    try {
      const data = fs.readFileSync(path.join(this.dataDir, filename), 'utf8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  writeFile(filename, data) {
    fs.writeFileSync(path.join(this.dataDir, filename), JSON.stringify(data, null, 2));
  }

  getTrips(filters = {}) {
    const trips = this.readFile('trips.json');
    return this.applyFilters(trips, filters);
  }

  getExpenses(filters = {}) {
    const expenses = this.readFile('expenses.json');
    return this.applyFilters(expenses, filters);
  }

  applyFilters(data, filters) {
    return data.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        return item[key]?.toLowerCase().includes(value.toLowerCase());
      });
    });
  }
}

module.exports = JsonDatabase;