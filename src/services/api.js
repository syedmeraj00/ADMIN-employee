// API Service for Admin Employee Dashboard (Database-based)
class ApiService {
  constructor() {
    this.baseUrl = 'http://localhost:3001/api';
  }

  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  async getTrips(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/trips?${params}`);
  }

  async getExpenses(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/expenses?${params}`);
  }

  async getKpis() {
    return this.request('/kpis');
  }

  async getTripFrequency(months = 6) {
    return this.request(`/analytics/trip-frequency?months=${months}`);
  }

  async getTopDestinations(limit = 5) {
    return this.request(`/analytics/top-destinations?limit=${limit}`);
  }

  async getDocuments(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/documents?${params}`);
  }

  async createDocument(document) {
    return this.request('/documents', {
      method: 'POST',
      body: JSON.stringify(document)
    });
  }

  async getPolicies() {
    return this.request('/policies');
  }

  async createPolicy(policy) {
    return this.request('/policies', {
      method: 'POST',
      body: JSON.stringify(policy)
    });
  }

  async getAdvisories() {
    return this.request('/advisories');
  }

  async createAdvisory(advisory) {
    return this.request('/advisories', {
      method: 'POST',
      body: JSON.stringify(advisory)
    });
  }

  async createTrip(trip) {
    return this.request('/trips', {
      method: 'POST',
      body: JSON.stringify(trip)
    });
  }

  async createExpense(expense) {
    return this.request('/expenses', {
      method: 'POST',
      body: JSON.stringify(expense)
    });
  }
}

export default new ApiService();