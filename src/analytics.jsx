import { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import TimeSeriesChart from './components/TimeSeriesChart';
import TripDetailModal from './components/TripDetailModal';
import Sidebar from './components/Sidebar';
import AnalyticsFilters from './components/analytics/AnalyticsFilters';
import KPICards from './components/analytics/KPICards';
import ChartsGrid from './components/analytics/ChartsGrid';
import TripsTable from './components/analytics/TripsTable';
import FilterChips from './components/analytics/FilterChips';
import { useAnalyticsData, useAnalyticsFilters, useAnalyticsMetrics } from './hooks/useAnalyticsData';
import { csvDownload, jsonDownload, fmtMoney, COLORS, createTableData } from './utils/analyticsUtils';
import { useAuth } from './hooks/useAuth';
import { PERMISSIONS } from './utils/rolePermissions';

export default function Analytics(){
  const navigate = useNavigate();
  const { role, checkPermission } = useAuth();
  const [collapsedSections, setCollapsedSections] = useState({});
  const [announce, setAnnounce] = useState('');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [activeTrip, setActiveTrip] = useState(null);

  const { trips, expenses, incidents } = useAnalyticsData();
  const { filters, filteredTrips, departments, regions, selectedSlice, setters } = useAnalyticsFilters(trips);
  const { freqByEmployee, spendByCategory, compliance, co2ByDestination, timeSeriesData } = useAnalyticsMetrics(trips, expenses, filteredTrips);

  const tableData = useMemo(() => createTableData(filteredTrips, sortKey, sortDir), [filteredTrips, sortKey, sortDir]);

  const toggleSort = useCallback((k) => {
    if(sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(k); setSortDir('desc'); }
  }, [sortKey]);

  const handleFilterChange = useCallback((key, value) => {
    if (key === 'clear') {
      setters.setDeptFilter('All');
      setters.setRegionFilter('All');
      setters.setQ('');
      setters.setSelectedSlice(null);
    } else {
      setters[`set${key.charAt(0).toUpperCase() + key.slice(1)}`]?.(value);
    }
  }, [setters]);

  const handleClearAll = useCallback(() => {
    setters.setDeptFilter('All');
    setters.setRegionFilter('All');
    setters.setQ('');
    setters.setSelectedSlice(null);
    setters.setStartDate('2025-07-01');
    setters.setEndDate('2025-12-31');
  }, [setters]);

  function downloadTripsCSV(){
    const rows = [['id','dept','region','destination','spend','date','status'], ...filteredTrips.map(t=>[t.id,t.dept,t.region,t.destination,t.spend,t.date,t.status])];
    csvDownload('trips-filtered.csv', rows);
  }
  function downloadExpensesCSV(){
    const rows = [['id','tripId','category','vendor','amount'], ...expenses.map(e=>[e.id,e.tripId,e.category,e.vendor,e.amount])];
    csvDownload('expenses.csv', rows);
  }
  function exportSnapshot(){ jsonDownload('analytics_snapshot.json', { trips, expenses, incidents, generatedAt: new Date().toISOString() }); }

  return (
    <div className="min-h-screen app-root p-8 font-sans" style={{background: 'var(--bg)', color: 'var(--card-text)'}}>
      <div className="flex gap-6 max-w-[1400px] mx-auto">
        <Sidebar />
        <main className={`dashboard-main flex-1 animate-slide-in`}>
          <div className="max-w-[1160px] mx-auto elevated p-6 shadow-lg animate-fade-in">
        <header className="mb-8 relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 via-amber-600/10 to-yellow-600/10" />
          <div className="relative p-8 flex items-center justify-between">
            <div className="space-y-3">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
                Analytics Hub
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">Advanced insights, trends & operational intelligence</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 dark:border-gray-700/50">
                {checkPermission(PERMISSIONS.EXPORT_ANALYTICS) && (
                  <>
                    <button type="button" onClick={downloadTripsCSV} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      📊 Export Trips
                    </button>
                    <button type="button" onClick={downloadExpensesCSV} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      💰 Export Expenses
                    </button>
                    <button type="button" onClick={exportSnapshot} className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                      📸 Snapshot
                    </button>
                  </>
                )}
                <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 text-sm font-medium">
                  ← Back
                </button>
              </div>
            </div>
          </div>
        </header>

            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-6 backdrop-blur-sm border border-orange-200/50 dark:border-orange-700/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl">
                  📊
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Analytics Dashboard</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📈</span>
                    <h3 className="font-semibold">Trip Analytics</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Comprehensive trip data analysis and insights</p>
                  <button type="button" onClick={downloadTripsCSV} className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Export Trip Data
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">💰</span>
                    <h3 className="font-semibold">Expense Analytics</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Detailed expense analysis and budget tracking</p>
                  <button type="button" onClick={downloadExpensesCSV} className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Export Expenses
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📸</span>
                    <h3 className="font-semibold">Data Snapshot</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Complete data export for backup and analysis</p>
                  <button type="button" onClick={exportSnapshot} className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium">
                    Create Snapshot
                  </button>
                </div>
              </div>
            </div>
            {/* Trip detail modal (drilldown) */}
            <TripDetailModal trip={activeTrip} expenses={expenses} onClose={() => setActiveTrip(null)} />
          </div>
        </main>
      </div>
    </div>
  );
}
