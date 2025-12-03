// Custom hook for KPI data management
import { useState, useEffect } from 'react';
import kpiService from '../services/kpi.js';

export function useKpis() {
  const [kpis, setKpis] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKpis();
  }, []);

  async function loadKpis() {
    try {
      setLoading(true);
      const data = await kpiService.getKpis();
      setKpis(data);
    } catch (err) {
      console.error('KPI load error:', err);
    } finally {
      setLoading(false);
    }
  }

  async function refreshKpis() {
    const data = await kpiService.getRealTimeKpis();
    setKpis(data);
    return data;
  }

  return { kpis, loading, refreshKpis };
}

export function useTravelAnalytics() {
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      setLoading(true);
      const data = await kpiService.getTravelAnalytics();
      setAnalytics(data);
    } finally {
      setLoading(false);
    }
  }

  return { analytics, loading, refreshAnalytics: loadAnalytics };
}