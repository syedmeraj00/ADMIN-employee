export function csvDownload(filename, rows) {
  try {
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); 
    a.href = url; 
    a.download = filename; 
    a.click(); 
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('CSV download failed:', error);
  }
}

export function jsonDownload(filename, obj) {
  try {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); 
    a.href = url; 
    a.download = filename; 
    a.click(); 
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('JSON download failed:', error);
  }
}

export function fmtMoney(n) { 
  return `$${Number(n||0).toLocaleString()}` 
}

export const COLORS = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#10b981'];

export const createTableData = (filteredTrips, sortKey, sortDir) => {
  const arr = filteredTrips.map(t => ({ 
    id: t.id, 
    date: t.date, 
    employee: t.employee, 
    dept: t.dept, 
    dest: t.destination, 
    spend: t.spend, 
    status: t.status 
  }));
  
  arr.sort((a,b) => {
    const mul = sortDir === 'asc' ? 1 : -1;
    if(sortKey === 'spend') return (a.spend - b.spend) * mul;
    if(sortKey === 'employee') return a.employee.localeCompare(b.employee) * mul;
    return (a.date.localeCompare(b.date)) * mul;
  });
  
  return arr;
};