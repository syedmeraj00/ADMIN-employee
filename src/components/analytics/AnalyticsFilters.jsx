import { memo } from 'react';

const labels = {
  search: 'Search (employee or destination)',
  department: 'Department',
  region: 'Region',
  dateRange: 'Date range',
  clearFilters: 'Clear filters'
};

const AnalyticsFilters = memo(({ 
  filters, 
  onFilterChange, 
  departments, 
  regions 
}) => {
  const { q, deptFilter, regionFilter, startDate, endDate } = filters;

  const handleChange = (key, value) => {
    try {
      onFilterChange(key, value);
    } catch (error) {
      console.error('Filter change error:', error);
    }
  };

  const handleClear = () => {
    try {
      onFilterChange('clear');
    } catch (error) {
      console.error('Clear filters error:', error);
    }
  };

  return (
    <aside className="w-80 flex-shrink-0 elevated p-4 space-y-4 sticky-card">
      <div>
        <label className="text-xs">{labels.search}</label>
        <input 
          value={q} 
          onChange={e => handleChange('q', e.target.value)} 
          className="w-full mt-1 p-2 border rounded text-sm" 
          placeholder="Search..." 
        />
      </div>

      <div>
        <label className="text-xs">{labels.department}</label>
        <select 
          value={deptFilter} 
          onChange={e => handleChange('deptFilter', e.target.value)} 
          className="w-full border p-2 rounded mt-1 text-sm"
        >
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      <div>
        <label className="text-xs">{labels.region}</label>
        <select 
          value={regionFilter} 
          onChange={e => handleChange('regionFilter', e.target.value)} 
          className="w-full border p-2 rounded mt-1 text-sm"
        >
          {regions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div>
        <label className="text-xs">{labels.dateRange}</label>
        <div className="flex gap-2 mt-1">
          <input 
            type="date" 
            value={startDate} 
            onChange={e => handleChange('startDate', e.target.value)} 
            className="w-1/2 p-2 border rounded text-sm" 
          />
          <input 
            type="date" 
            value={endDate} 
            onChange={e => handleChange('endDate', e.target.value)} 
            className="w-1/2 p-2 border rounded text-sm" 
          />
        </div>
      </div>

      <button 
        type="button" 
        onClick={handleClear} 
        className="px-3 py-2 w-full border rounded text-sm"
      >
        {labels.clearFilters}
      </button>
    </aside>
  );
});

AnalyticsFilters.displayName = 'AnalyticsFilters';

export default AnalyticsFilters;