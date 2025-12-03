// KPI Service for Dashboard Analytics
import apiService from './api.js';

const CACHE_TIMEOUT = 5 * 60 * 1000; // 5 minutes
const DEFAULT_KPIS = { trips: 0, totalSpend: 0, airfare: 0, hotels: 0, cars: 0, travelers: 0, destinations: 0 };

class KpiService {
  constructor() {
    this.kpiCache = new Map();
  }

  async getKpis() {
    try {
      const cached = this.getCachedData('main');
      if (cached) return cached;

      console.log('Fetching KPIs from API');
      const kpis = await apiService.getKpis();
      this.setCachedData('main', kpis);
      console.log('KPIs fetched successfully:', kpis);
      return kpis;
    } catch (error) {
      console.error('Failed to fetch KPIs:', error.message);
      return DEFAULT_KPIS;
    }
  }

  getCachedData(key) {
    const cached = this.kpiCache.get(key);
    return cached && Date.now() - cached.timestamp < CACHE_TIMEOUT ? cached.data : null;
  }

  setCachedData(key, data) {
    this.kpiCache.set(key, { data, timestamp: Date.now() });
  }

  async getTravelAnalytics() {
    try {
      console.log('Fetching travel analytics');
      const [tripFreq, topDest, kpis] = await Promise.all([
        this.safeApiCall(() => apiService.getTripFrequency(), []),
        this.safeApiCall(() => apiService.getTopDestinations(), []),
        this.safeApiCall(() => this.getKpis(), DEFAULT_KPIS)
      ]);

      const avgSpendPerTrip = this.calculateAvgSpend(kpis.totalSpend, kpis.trips);
      
      return {
        tripFrequency: tripFreq,
        topDestinations: topDest,
        summary: {
          totalTrips: kpis.trips,
          totalSpend: kpis.totalSpend,
          avgSpendPerTrip
        }
      };
    } catch (error) {
      console.error('Failed to fetch travel analytics:', error.message);
      return this.getDefaultAnalytics();
    }
  }

  calculateAvgSpend(totalSpend, trips) {
    return trips > 0 && totalSpend != null ? Math.round(totalSpend / trips) : 0;
  }

  getDefaultAnalytics() {
    return { tripFrequency: [], topDestinations: [], summary: { totalTrips: 0, totalSpend: 0, avgSpendPerTrip: 0 } };
  }

  async safeApiCall(apiCall, fallback) {
    try {
      return await apiCall();
    } catch (error) {
      console.warn('API call failed, using fallback:', error.message);
      return fallback;
    }
  }

  async getExpenseBreakdown() {
    try {
      const kpis = await this.safeApiCall(() => this.getKpis(), DEFAULT_KPIS);
      return this.formatExpenseBreakdown(kpis);
    } catch (error) {
      console.error('Failed to get expense breakdown:', error.message);
      return this.getDefaultExpenseBreakdown();
    }
  }

  formatExpenseBreakdown(kpis) {
    return [
      { name: 'Airfare', value: kpis.airfare || 0 },
      { name: 'Hotels', value: kpis.hotels || 0 },
      { name: 'Cars', value: kpis.cars || 0 }
    ];
  }

  getDefaultExpenseBreakdown() {
    return [{ name: 'Airfare', value: 0 }, { name: 'Hotels', value: 0 }, { name: 'Cars', value: 0 }];
  }

  async getRealTimeKpis() {
    try {
      console.log('Fetching real-time KPIs');
      const kpis = await apiService.getKpis();
      console.log('Real-time KPIs fetched successfully');
      return kpis;
    } catch (error) {
      console.error('Failed to fetch real-time KPIs:', error.message);
      return DEFAULT_KPIS;
    }
  }

  clearCache() {
    console.log('Clearing KPI cache');
    this.kpiCache.clear();
  }
}

export default new KpiService();