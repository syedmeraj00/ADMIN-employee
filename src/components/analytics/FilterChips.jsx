import { memo } from 'react';

const FilterChips = memo(({ 
  filters, 
  selectedSlice, 
  onClearFilter, 
  onClearAll, 
  setAnnounce 
}) => {
  const { q, deptFilter, regionFilter, startDate, endDate } = filters;
  const hasFilters = q || deptFilter !== 'All' || regionFilter !== 'All' || selectedSlice || startDate || endDate;

  if (!hasFilters) return null;

  return (
    <div className="max-w-[1200px] mx-auto mb-4">
      <div className="flex items-center gap-2 flex-wrap">
        {q && (
          <button 
            type="button" 
            onClick={() => { onClearFilter('q', ''); setAnnounce('Search cleared'); }} 
            className="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            Search: {q} ✕
          </button>
        )}
        {deptFilter !== 'All' && (
          <button 
            type="button" 
            onClick={() => { onClearFilter('deptFilter', 'All'); setAnnounce('Department filter cleared'); }} 
            className="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            Dept: {deptFilter} ✕
          </button>
        )}
        {regionFilter !== 'All' && (
          <button 
            type="button" 
            onClick={() => { onClearFilter('regionFilter', 'All'); setAnnounce('Region filter cleared'); }} 
            className="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            Region: {regionFilter} ✕
          </button>
        )}
        {selectedSlice && (
          <button 
            type="button" 
            onClick={() => { onClearFilter('selectedSlice', null); setAnnounce('Donut selection cleared'); }} 
            className="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            Filter: {selectedSlice} ✕
          </button>
        )}
        {(startDate || endDate) && (
          <button 
            type="button" 
            onClick={() => { 
              onClearFilter('startDate', '2025-07-01'); 
              onClearFilter('endDate', '2025-12-31'); 
              setAnnounce('Date range reset'); 
            }} 
            className="text-xs bg-gray-100 px-2 py-1 rounded"
          >
            Date: {startDate} → {endDate} ✕
          </button>
        )}
        <button 
          type="button" 
          onClick={() => { onClearAll(); setAnnounce('All filters cleared'); }} 
          className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded"
        >
          Clear all
        </button>
      </div>
    </div>
  );
});

FilterChips.displayName = 'FilterChips';

export default FilterChips;