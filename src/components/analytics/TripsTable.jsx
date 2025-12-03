import { memo } from 'react';

const TripsTable = memo(({ 
  tableData, 
  sortKey, 
  toggleSort, 
  collapsedSections, 
  onToggleCollapse, 
  onRowClick, 
  fmtMoney 
}) => (
  <div className="mt-6 elevated p-0">
    <div className="card-header p-4">
      <div className="card-title">Trips (table)</div>
      <div className="card-actions">
        <div className="text-xs text-gray-500 mr-2">Sort:</div>
        <button 
          type="button" 
          className={`px-2 py-1 border rounded text-sm ${sortKey==='date'?'bg-gray-100':''}`} 
          onClick={() => toggleSort('date')}
        >
          Date
        </button>
        <button 
          type="button" 
          className={`px-2 py-1 border rounded text-sm ${sortKey==='employee'?'bg-gray-100':''}`} 
          onClick={() => toggleSort('employee')}
        >
          Employee
        </button>
        <button 
          type="button" 
          className={`px-2 py-1 border rounded text-sm ${sortKey==='spend'?'bg-gray-100':''}`} 
          onClick={() => toggleSort('spend')}
        >
          Spend
        </button>
        <button 
          className="card-collapse" 
          onClick={() => onToggleCollapse('tripsTable')}
        >
          {collapsedSections.tripsTable ? 'Expand' : 'Collapse'}
        </button>
      </div>
    </div>

    <div className={collapsedSections.tripsTable ? 'card-body-collapsed' : 'overflow-x-auto p-4'}>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs" style={{ color: 'var(--muted)' }}>
            <th>ID</th><th>Date</th><th>Employee</th><th>Dept</th><th>Destination</th><th>Spend</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map(r => (
            <tr
              key={r.id}
              className="border-t hover:bg-gray-50 cursor-pointer"
              style={{ borderColor: 'rgba(241,245,249,0.1)' }}
              onClick={() => onRowClick(r.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onRowClick(r.id);
                  e.preventDefault();
                }
              }}
            >
              <td className="py-2">{r.id}</td>
              <td>{r.date}</td>
              <td>{r.employee}</td>
              <td>{r.dept}</td>
              <td>{r.dest}</td>
              <td className="font-semibold">{fmtMoney(r.spend)}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
));

TripsTable.displayName = 'TripsTable';

export default TripsTable;