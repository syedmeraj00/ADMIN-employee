import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ThemeToggle from './theme-toggle';
import GlobalMap from './components/GlobalMap';
import RiskFeed from './components/RiskFeed';
import WidgetManager from './components/WidgetManager';
import CorporateDonut from './components/CorporateDonut';
import apiService from './services/api.js';
import kpiService from './services/kpi.js';
import { useKpis } from './hooks/useKpis.js';
import KpiCard from './components/KpiCard.jsx';

// TravelDashboard.jsx - with API and KPI connections

// Navigation Item Component
function NavItem({ icon, label, active, onClick, collapsed, badge }) {
  return (
    <button 
      className={`nav-item ${active ? 'active' : ''}`} 
      onClick={onClick}
      title={collapsed ? label : ''}
    >
      <span className="nav-item-icon">{icon}</span>
      {!collapsed && (
        <>
          <span className="nav-item-label">{label}</span>
          {badge && <span className="nav-item-badge">{badge}</span>}
        </>
      )}
      {active && <div className="nav-item-indicator" />}
    </button>
  );
}

const reasonsData = [];

const COLORS = ['#2d0636', '#5a2d64', '#8a417f', '#b46ca6', '#c79ac1', '#e1cbe0', '#f3e9f4', '#efe6f0', '#efe9f7'];

export default function TravelDashboard() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [selectedReason, setSelectedReason] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const [chartCard, setChartCard] = useState(null);
  const [collapsedCards, setCollapsedCards] = useState({});
  const [summary, setSummary] = useState({
    airfare: 0, hotels: 0, cars: 0, total: 0,
    trips: 0, travelers: 0, destinations: 0,
    avgPlanBook: 'N/A', avgApproval: 'N/A'
  });
  const [tripFrequencyData, setTripFrequencyData] = useState([]);
  const [topDestinationsData, setTopDestinationsData] = useState([]);
  const [visibleWidgets, setVisibleWidgets] = useState(() => {
    try{ const raw = localStorage.getItem('dashboard_widgets'); if(raw) return JSON.parse(raw); }catch{};
    return ['tripFrequency','topDestinations','riskFeed'];
  });
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('currentUser')) || { name: 'Admin Name', email: 'admin@example.com' } } catch { return { name: 'Admin Name', email: 'admin@example.com' } }
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const [roleLocal, setRoleLocal] = useState(() => localStorage.getItem('currentRole') || 'employee');
  const location = useLocation();

  useEffect(() => {
    loadDashboardData();
    
    function onStorage(e){
      if(e.key === 'currentUser'){
        try{ setUser(JSON.parse(e.newValue)) }catch{ }
      }
      if(e.key === 'currentRole'){
        try{ setRoleLocal(e.newValue || 'employee') }catch{}
      }
      if(e.key.includes('_data')){
        loadDashboardData();
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  async function loadDashboardData() {
    try {
      const [kpis, analytics] = await Promise.all([
        kpiService.getKpis(),
        kpiService.getTravelAnalytics()
      ]);
      
      setSummary({
        airfare: kpis.airfare || 0,
        hotels: kpis.hotels || 0,
        cars: kpis.cars || 0,
        total: kpis.totalSpend || 0,
        trips: kpis.trips || 0,
        travelers: kpis.travelers || 0,
        destinations: kpis.destinations || 0,
        avgPlanBook: kpis.avgPlanBook || 'N/A',
        avgApproval: kpis.avgApproval || 'N/A'
      });
      
      setTripFrequencyData(analytics.tripFrequency || []);
      setTopDestinationsData(analytics.topDestinations || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }

  useEffect(() => {
    function onClick(e){
      if(profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  function updateRole(r){
    localStorage.setItem('currentRole', r);
    setRoleLocal(r);
    // notify other components in the same window
    window.dispatchEvent(new CustomEvent('role-updated', { detail: r }));
  }

  function doLogout(){
    localStorage.removeItem('currentRole');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAuthenticated');
    setUser({ name: 'Guest', email: '' });
    setRoleLocal('employee');
    window.dispatchEvent(new Event('logout'));
    navigate('/login');
  }

  function isActive(path) {
    return location && location.pathname === path;
  }

  function go(path, opts) {
    if (opts) navigate(path, opts);
    else navigate(path);
  }

  function toggleExpand(id){
    setExpandedCard((s) => s === id ? null : id);
  }

  function openChartCard({ title = 'Details', item = {}, index = 0, dataset = [], colors = [] } = {}){
    const total = (dataset || []).reduce((s, it) => s + (it.value || 0), 0) || 1;
    const pct = Math.round(((item.value || 0) / total) * 100);
    setChartCard({ title, name: item.name || item.label || 'Item', value: item.value || 0, pct, color: colors[index % colors.length] || 'var(--accent)' });
  }

  function closeChartCard(){ setChartCard(null); }

  useEffect(() => {
    function onKey(e){ if(e.key === 'Escape') closeChartCard(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen app-root p-8 font-sans animate-fade-in" style={{background: 'var(--bg)', color: 'var(--card-text)', overflow: 'hidden'}}>
      {chartCard && (
        <div className="fixed inset-0 z-40 flex items-center justify-center" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/40" onClick={closeChartCard} />
          <div className="elevated p-6 shadow-xl z-50 w-[min(720px,95%)]">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{chartCard.title}</h3>
                <div className="text-sm text-muted mt-1">{chartCard.name}</div>
              </div>
              <div>
                <button type="button" className="px-3 py-1 border rounded" onClick={closeChartCard} aria-label="Close">Close</button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div style={{width:64, height:64, borderRadius:8, background:chartCard.color}} />
              <div>
                <div className="text-2xl font-bold">{chartCard.value}</div>
                <div className="text-sm text-muted">{chartCard.pct}% of total</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-6 max-w-[1400px] mx-auto">
        <aside className={`enhanced-sidebar ${collapsed ? 'collapsed' : ''}`} style={{position: 'fixed', top: 0, left: 0, height: '100vh', overflowY: 'hidden'}}>
          <div className="sidebar-header">
            <div className="brand-section">
              <div className="brand-logo">
                <div className="logo-icon">🏢</div>
                {!collapsed && <span className="brand-text">TravelAdmin</span>}
              </div>
              <button type="button" className="collapse-btn" onClick={() => setCollapsed(s => !s)} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
                {collapsed ? '→' : '←'}
              </button>
            </div>
          </div>

          <div className="profile-section">
            <div className="profile-card" onClick={() => setProfileOpen(s => !s)}>
              <div className="profile-avatar">
                <span>{user?.name?.charAt(0).toUpperCase() || 'A'}</span>
                <div className="status-indicator"></div>
              </div>
              {!collapsed && (
                <div className="profile-info">
                  <div className="profile-name">{user?.name || 'Admin User'}</div>
                  <div className="profile-role">{roleLocal}</div>
                </div>
              )}
              {!collapsed && <div className="profile-arrow">{profileOpen ? '▲' : '▼'}</div>}
            </div>

            {profileOpen && !collapsed && (
              <div className="profile-dropdown">
                <div className="profile-menu-item" onClick={() => { setProfileOpen(false); go('/profile'); }}>
                  <span className="menu-icon">👤</span>
                  <span>Profile</span>
                </div>
                <div className="profile-menu-item" onClick={() => { setProfileOpen(false); go('/settings'); }}>
                  <span className="menu-icon">⚙️</span>
                  <span>Settings</span>
                </div>
                <div className="role-selector">
                  <label>Role:</label>
                  <select value={roleLocal} onChange={e => updateRole(e.target.value)}>
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="finance">Finance</option>
                  </select>
                </div>
                <div className="profile-menu-item logout" onClick={doLogout}>
                  <span className="menu-icon">🚪</span>
                  <span>Logout</span>
                </div>
              </div>
            )}
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section">
              <div className="nav-section-title">{!collapsed && 'Main'}</div>
              <NavItem icon="🏠" label="Dashboard" path="/" active={isActive('/')} onClick={() => go('/')} collapsed={collapsed} />
              <NavItem icon="📊" label="Analytics" path="/analytics" active={isActive('/analytics')} onClick={() => go('/analytics')} collapsed={collapsed} />
            </div>
            
            <div className="nav-section">
              <div className="nav-section-title">{!collapsed && 'Travel'}</div>
              <NavItem icon="✈️" label="Trips" path="/trips" active={isActive('/trips')} onClick={() => go('/trips')} collapsed={collapsed} />
              <NavItem icon="💰" label="Expenses" path="/expense" active={isActive('/expense')} onClick={() => go('/expense')} collapsed={collapsed} />
              <NavItem icon="📄" label="Documents" path="/documents" active={isActive('/documents')} onClick={() => go('/documents')} collapsed={collapsed} />
            </div>
            
            <div className="nav-section">
              <div className="nav-section-title">{!collapsed && 'Management'}</div>
              <NavItem icon="📋" label="Policy" path="/policy" active={isActive('/policy')} onClick={() => go('/policy')} collapsed={collapsed} />
              <NavItem icon="⚠️" label="Risk" path="/risk" active={isActive('/risk')} onClick={() => go('/risk')} collapsed={collapsed} />
            </div>
          </nav>

        </aside>

          <main className={`dashboard-main ${collapsed ? 'sidebar-collapsed' : ''} flex-1 animate-slide-in`} style={{marginLeft: '260px', height: '100vh', overflowY: 'auto'}}>
          <div className="max-w-[1160px] mx-auto elevated p-6 shadow-lg animate-fade-in">
            <header className="mb-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-blue-600/10 to-indigo-600/10 rounded-2xl" />
              <div className="relative p-8 flex items-center justify-between">
                <div className="space-y-2">
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Travel Dashboard
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-300">Comprehensive travel management & analytics</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-200/50 dark:border-gray-700/50">
                    <ThemeToggle />
                  </div>
                </div>
              </div>
            </header>

            {/* Enhanced summary cards with glassmorphism */}
            <section className="grid grid-cols-4 gap-6 mb-8">
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5" />
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl text-white shadow-lg">
                    ✈️
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    ${summary.airfare.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Airfare</div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5" />
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-2xl text-white shadow-lg">
                    🏨
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    ${summary.hotels.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Hotels</div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5" />
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-2xl text-white shadow-lg">
                    🚗
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                    ${summary.cars.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Cars</div>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/30 hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5" />
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl text-white shadow-lg">
                    💰
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    ${summary.total.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Spend</div>
                </div>
              </div>
            </section>

            {/* KPI row */}
            <section className="grid grid-cols-5 gap-4 mb-6 animate-slide-in">
              <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '1.5rem', textAlign: 'center', transition: 'all 0.4s ease', cursor: 'pointer'}} onClick={() => go('/trips')}>
                <div style={{fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{summary.trips}</div>
                <div style={{color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem'}}>Trips</div>
              </div>
              <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '1.5rem', textAlign: 'center'}}>
                <div style={{fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{summary.travelers}</div>
                <div style={{color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem'}}>Travelers</div>
              </div>
              <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '1.5rem', textAlign: 'center'}}>
                <div style={{fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{summary.destinations}</div>
                <div style={{color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem'}}>Destinations</div>
              </div>
              <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '1.5rem', textAlign: 'center'}}>
                <div style={{fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{summary.avgPlanBook}</div>
                <div style={{color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem'}}>Avg. plan - book</div>
              </div>
              <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '1.5rem', textAlign: 'center'}}>
                <div style={{fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{summary.avgApproval}</div>
                <div style={{color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem'}}>Avg. time to approval</div>
              </div>
            </section>

            {/* Main content */}
            <section className="grid grid-cols-12 gap-6">
              <div className="col-span-7 elevated p-6">
                <h3 className="font-semibold text-lg mb-4 inline-block elevated px-3 py-1 rounded-full">Corporate reasons for travelling</h3>
                <div className="charts-section flex items-center gap-6">
                  <div className="chart-card" style={{ width: 320, height: 320 }}>
                    <h4 className="sr-only">Corporate Reasons</h4>
                    <DynamicPieChart data={reasonsData} colors={COLORS} onSliceClick={(item, i) => { setSelectedReason(item.name); openChartCard({ title: 'Reason details', item, index: i, dataset: reasonsData, colors: COLORS }); }} />
                    {selectedReason && (
                      <div className="mt-2 text-sm text-slate-600">
                        Filter: <strong>{selectedReason}</strong> <button type="button" className="px-2 py-0.5 ml-3 rounded border text-xs" onClick={() => setSelectedReason(null)}>Clear</button>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <ul className="space-y-2 text-sm text-slate-600">
                      {reasonsData.map((r, i) => (
                        <li key={r.name} className="flex items-center justify-between border-b pb-2">
                          <div className="flex items-center gap-3">
                            <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                            <span>{r.name}</span>
                          </div>
                          <div className="font-semibold">{r.value}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="col-span-5 elevated p-6">
                <div className="space-y-6">
                  <div
                    className="bg-gradient-to-r from-purple-700 to-purple-600 text-white rounded-lg p-4 flex items-center justify-between kpi-card-clickable elevated"
                    onClick={() => toggleExpand('flights') }
                    role="button"
                    tabIndex={0}
                  >
                    <div>
                      <div className="text-xs uppercase opacity-90">Flights</div>
                      <div className="text-2xl font-bold">21</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">17,499.38</div>
                      <div className="text-xs mt-1"><span className="text-amber-300">29.14% Business</span> <span className="text-white/60">|</span> <span className="text-sky-200">72.89% Econ</span></div>
                    </div>
                  </div>
                  {expandedCard === 'flights' && (
                    <div className="p-3 elevated text-sm text-slate-700">Flight details: 21 trips this month — click KPI to collapse.</div>
                  )}

                  <div className="elevated p-4 flex items-center justify-between kpi-card-clickable" onClick={() => toggleExpand('hotels')} role="button" tabIndex={0}>
                    <div>
                      <div className="text-xs uppercase text-slate-600">Hotels</div>
                      <div className="text-2xl font-bold">14</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">41 Nights</div>
                      <div className="text-xs text-slate-500 mt-1">Average rating:</div>
                      <div className="mt-1">⭐ ⭐ ⭐ ⭐</div>
                    </div>
                  </div>
                  {expandedCard === 'hotels' && (
                    <div className="p-3 elevated text-sm text-slate-700">Hotel breakdown and nightly rates — demo details.</div>
                  )}

                  <div className="elevated p-4 flex items-center justify-between kpi-card-clickable" onClick={() => toggleExpand('cars')} role="button" tabIndex={0}>
                    <div>
                      <div className="text-xs uppercase text-slate-500">Cars</div>
                      <div className="text-2xl font-bold">8</div>
                    </div>
                    <div className="text-right text-slate-500">27 Days</div>
                  </div>
                  {expandedCard === 'cars' && (
                    <div className="p-3 elevated text-sm text-slate-700">Car rentals summary and vendors.</div>
                  )}
                </div>
              </div>
            </section>

            {/* Faux 3D bar chart removed */}

          {/*}  <footer className="mt-6 text-center text-xs text-gray-400">This graph/chart is linked to excel, and changes automatically based on data. Just left click on it and select "Edit Data".</footer>

            {/* Reporting & Analytics Section */}
            <section className="mt-12 max-w-[1160px] mx-auto">
              <h2 className="text-2xl font-semibold mb-4">Reporting & Analytics</h2>
              <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-7 elevated p-6">
                    {visibleWidgets.includes('tripFrequency') && (
                      <>
                        <h3 className="font-semibold text-lg mb-2">Trip Frequency (last 6 months)</h3>
                        <TripFrequencyBarChart data={tripFrequencyData} />
                      </>
                    )}
                  </div>

                  <div className="col-span-5 elevated p-6">
                    {visibleWidgets.includes('topDestinations') && (
                      <>
                        <h3 className="font-semibold text-lg mb-2">Top Destinations</h3>
                        <TopDestinationsChart data={topDestinationsData} />
                      </>
                    )}
                  </div>
              </div>
            </section>

            {/* Extra row: map and risk feed + widget manager */}
            <section className="mt-8 grid grid-cols-12 gap-6">
              <div className="col-span-8">
                <div className="elevated p-6">
                  <GlobalMap locations={[
                    { id: 'lon', label: 'London', lat: 51.5074, lng: -0.1278, count: 27, color: '#7c3aed' },
                    { id: 'ny', label: 'New York', lat: 40.7128, lng: -74.0060, count: 24, color: '#06b6d4' },
                    { id: 'tok', label: 'Tokyo', lat: 35.6762, lng: 139.6503, count: 20, color: '#f59e0b' },
                    { id: 'par', label: 'Paris', lat: 48.8566, lng: 2.3522, count: 16, color: '#ef4444' },
                  ]} />
                </div>
              </div>

              <div className="col-span-4 space-y-4">
                <div className="elevated p-4">
                  <WidgetManager initial={visibleWidgets} onChange={(w) => setVisibleWidgets(w)} />
                </div>

                <div className="elevated p-4">
                  {visibleWidgets.includes('riskFeed') && <RiskFeed />}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

// Trip Frequency Bar Chart Component
function TripFrequencyBarChart({ data = [] }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div className="flex items-end gap-3 h-32 w-full">
      {data.map((d) => (
        <div key={d.month} className="flex flex-col items-center flex-1">
          <div className="w-7 rounded-t bg-purple-400" style={{ height: `${(d.count / max) * 100}%`, minHeight: 12 }}>
            <div className="sr-only">{d.count} trips</div>
          </div>
          <div className="text-xs text-gray-500 mt-1">{d.month}</div>
          <div className="text-xs font-semibold text-slate-700">{d.count}</div>
        </div>
      ))}
    </div>
  );
}

// DynamicPieChart and Faux3DBarChart helpers
function DynamicPieChart(props){
  // Keep the previous API but delegate rendering to the shared CorporateDonut for consistent look
  const { data, colors, size, onSliceClick } = props;
  return <CorporateDonut data={data} colors={colors} size={size} onSliceClick={onSliceClick} />;
}

function Faux3DBarChart({ data }){
  const max = Math.max(...data.map(d => d.value));
  return (
    <div className="faux-3d-chart" role="list" aria-label="Carbon by destination">
      {data.map((d, i) => {
        const height = `${(d.value / max) * 220}px`;
        return (
          <div key={d.label} className="f3d-bar-wrap" role="listitem" data-showtooltip={false}>
            <div
              className="f3d-bar"
              role="button"
              tabIndex={0}
              aria-label={`${d.label}: ${d.value} metric tons`}
              style={{height}}
            >
              <div className="f3d-bar-top" />
              <div className="f3d-bar-front">{d.value}</div>
            </div>
            <div className="f3d-tooltip" role="status" aria-live="polite">{d.label}: {d.value}</div>
            <div className="f3d-label">{d.label}</div>
          </div>
        )
      })}
    </div>
  )
}

// Top Destinations horizontal bar chart (simple, accessible, static SVG)
function TopDestinationsChart({ data = [] }){
  // reuse DynamicPieChart for consistent look & interactions
  const colors = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#10b981', '#c084fc', '#60a5fa'];
  const formatted = (data || []).map(d => ({ name: d.label, value: d.value }));

  return (
    <div className="flex items-start gap-4">
      <div className="flex-none">
        <DynamicPieChart data={formatted} colors={colors} size={160} />
      </div>
      <div className="flex-1 min-w-0">
        {(formatted || []).map((a, i) => {
          const total = formatted.reduce((s, it) => s + (it.value || 0), 0) || 1;
          const pct = Math.round(((a.value || 0) / total) * 100);
          return (
            <div key={a.name} className="flex items-center justify-between text-sm mb-3">
              <button type="button" onClick={() => openChartCard({ title: 'Destination details', item: a, index: i, dataset: formatted, colors })} className="flex items-center space-x-3 min-w-0 text-left" style={{background:'transparent', border:'none', padding:0}}>
                <span className="inline-block rounded-sm flex-shrink-0" style={{width:14, height:14, background: colors[i % colors.length]}} />
                <span className="truncate text-sm" style={{color:'var(--muted)'}}>{a.name}</span>
              </button>
              <div className="text-sm font-semibold ml-3" style={{color:'var(--card-text)'}}>{pct}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
