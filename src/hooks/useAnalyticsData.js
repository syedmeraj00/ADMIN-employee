import { useMemo, useState, useEffect } from 'react';

export const useAnalyticsData = () => {
  const [trips] = useState([]);
  const [expenses, setExpenses] = useState(() => {
    try { 
      const raw = localStorage.getItem('td_expenses'); 
      if(raw) return JSON.parse(raw); 
    } catch (error) {
      console.warn('Failed to load expenses:', error);
    }
    return [];
  });
  const [incidents] = useState([]);

  useEffect(() => {
    function onStorage(e) { 
      if(e.key === 'td_expenses') { 
        try { 
          setExpenses(JSON.parse(e.newValue || '[]')); 
        } catch (error) {
          console.warn('Failed to parse expenses:', error);
        }
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { trips, expenses, incidents };
};

export const useAnalyticsFilters = (trips) => {
  const [deptFilter, setDeptFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [q, setQ] = useState('');
  const [startDate, setStartDate] = useState('2025-07-01');
  const [endDate, setEndDate] = useState('2025-12-31');
  const [selectedSlice, setSelectedSlice] = useState(null);

  const departments = useMemo(() => {
    const depts = new Set(trips.map(t => t.dept));
    return ['All', ...Array.from(depts)];
  }, [trips]);

  const regions = useMemo(() => {
    const regs = new Set(trips.map(t => t.region));
    return ['All', ...Array.from(regs)];
  }, [trips]);

  const filteredTrips = useMemo(() => trips.filter(t => {
    if(deptFilter !== 'All' && t.dept !== deptFilter) return false;
    if(regionFilter !== 'All' && t.region !== regionFilter) return false;
    if(q && !(t.employee.toLowerCase().includes(q.toLowerCase()) || t.destination.toLowerCase().includes(q.toLowerCase()))) return false;
    if(startDate && t.date < startDate) return false;
    if(endDate && t.date > endDate) return false;
    if(selectedSlice && t.destination !== selectedSlice) return false;
    return true;
  }), [trips, deptFilter, regionFilter, q, startDate, endDate, selectedSlice]);

  const filters = { q, deptFilter, regionFilter, startDate, endDate };
  
  const setters = {
    setQ, setDeptFilter, setRegionFilter, setStartDate, setEndDate, setSelectedSlice
  };

  return {
    filters,
    filteredTrips,
    departments,
    regions,
    selectedSlice,
    setters
  };
};

export const useAnalyticsMetrics = (trips, expenses, filteredTrips) => {
  const freqByEmployee = useMemo(() => {
    const map = {};
    filteredTrips.forEach(t => map[t.employee] = (map[t.employee]||0)+1);
    return Object.entries(map).map(([k,v]) => ({ name:k, trips:v }));
  }, [filteredTrips]);

  const spendByCategory = useMemo(() => {
    const map = {};
    (expenses||[]).forEach(e => { 
      const cat = e.category || 'Other'; 
      map[cat] = (map[cat]||0) + (Number(e.amount)||0); 
    });
    return Object.entries(map).map(([k,v]) => ({ name:k, value:v }));
  }, [expenses]);

  const compliance = useMemo(() => {
    const approved = trips.filter(t=>t.status==='Approved').length;
    const pending = trips.filter(t=>t.status==='Pending').length;
    const completed = trips.filter(t=>t.status==='Completed').length;
    return [
      { name:'Approved', value:approved }, 
      { name:'Pending', value:pending }, 
      { name:'Completed', value:completed }
    ];
  }, [trips]);

  const co2ByDestination = useMemo(() => {
    const map = {};
    trips.forEach(t => map[t.destination] = (map[t.destination]||0) + Math.round(t.spend/100));
    return Object.entries(map).map(([k,v]) => ({ name:k, value:v }));
  }, [trips]);

  const timeSeriesData = useMemo(() => {
    const map = {};
    trips.forEach(t => {
      const key = t.date.slice(0,7);
      map[key] = (map[key]||0) + (t.spend||0);
    });
    return Object.entries(map).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v])=>({ x:k, y:v }));
  }, [trips]);

  return {
    freqByEmployee,
    spendByCategory,
    compliance,
    co2ByDestination,
    timeSeriesData
  };
};