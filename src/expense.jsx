import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import { useAuth } from './hooks/useAuth';
import { PERMISSIONS } from './utils/rolePermissions';
import { db } from './db/database';

function uid(){ return Math.random().toString(36).slice(2,9); }

function readLS(key, fallback){ try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }catch{ return fallback; } }
function writeLS(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch{} }

export default function ExpensePage(){
  const navigate = useNavigate();
  const { role, checkPermission } = useAuth();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState(() => readLS('td_employees', []));
  const [trips, setTrips] = useState(() => readLS('td_trips_v2', []));
  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({ date: '', employeeId: '', tripId: '', amount: '', category: '', receiptUrl: '' });
  const [filter, setFilter] = useState({ status: 'all' });

  // Load expenses from API
  useEffect(() => {
    loadExpenses();
  }, []);

  async function loadExpenses() {
    try {
      const data = await db.getAll('expenses');
      setExpenses(data);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    }
  }
  const fileRef = useRef(null);

  useEffect(()=>{ writeLS('td_employees', employees); }, [employees]);
  useEffect(()=>{ writeLS('td_trips_v2', trips); }, [trips]);
  async function saveExpense(expense) {
    try {
      await db.add('expenses', expense);
      loadExpenses();
    } catch (error) {
      console.error('Failed to save expense:', error);
    }
  }

  // helpers
  function addEmployee(name, budget){ const e = { id: uid(), name, budget: Number(budget)||0 }; setEmployees(s => [e, ...s]); }
  function addTrip(trip){ const t = { id: uid(), ...trip }; setTrips(s => [t, ...s]); }
  async function addExpense(){
    const e = { id: uid(), date: newExpense.date || new Date().toISOString().slice(0,10), employee_id: newExpense.employeeId || (employees[0] && employees[0].id) || '', trip_id: newExpense.tripId || null, amount: Number(newExpense.amount)||0, category: newExpense.category||'Other', receiptUrl: newExpense.receiptUrl||'', submitted: Boolean(newExpense.receiptUrl), flagged: false };
    await saveExpense(e);
    setNewExpense({ date:'', employeeId:'', tripId:'', amount:'', category:'', receiptUrl:'' });
  }

  async function updateExpense(id, patch){ 
    const expense = expenses.find(x => x.id === id);
    if (expense) {
      const updated = {...expense, ...patch};
      await db.update('expenses', updated);
      loadExpenses();
    }
  }

  function computeEmployeeUtil(employeeId){
    const e = employees.find(x=>x.id===employeeId);
    const budget = e ? Number(e.budget)||0 : 0;
    const spent = expenses.filter(x=>x.employee_id===employeeId).reduce((s,x)=>s + (Number(x.amount)||0), 0);
    return { budget, spent, remaining: budget - spent, pct: budget ? Math.round((spent/budget)*100) : 0 };
  }

  async function exportCSV(){
    setLoading(true);
    try {
      const rows = [ ['ID','Date','Trip','Amount','Category','Status'] ];
      for(const r of expenses){
        const trip = trips.find(t=>t.id===r.trip_id)?.title || r.trip_id || '';
        rows.push([r.id, r.date, trip, r.amount, r.category, r.submitted ? 'Submitted':'Draft']);
      }
      const csv = rows.map(r=>r.map(c=>`"${(''+c).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`; a.click(); URL.revokeObjectURL(url);
    } catch (error) {
      alert('Export failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function exportPDF(){
    setLoading(true);
    try {
      const reportContent = `
        <html><head><title>Expense Report</title><style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
        </style></head><body>
          <h1>Expense Report</h1>
          <table>
            <tr><th>Date</th><th>Category</th><th>Amount</th><th>Status</th></tr>
            ${expenses.map(e => `<tr><td>${e.date}</td><td>${e.category}</td><td>$${e.amount}</td><td>${e.submitted ? 'Submitted' : 'Draft'}</td></tr>`).join('')}
          </table>
        </body></html>
      `;
      const printWindow = window.open('', '_blank');
      printWindow.document.write(reportContent);
      printWindow.document.close();
      printWindow.print();
    } catch (error) {
      alert('PDF generation failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  }



  useEffect(()=>{
    const threshold = new Date(); threshold.setDate(threshold.getDate() - 14);
    setExpenses(s => s.map(x => ({ ...x, flagged: x.flagged || (!x.submitted && new Date(x.date) < threshold) })))
  }, []);

  function varianceReport(){
    const report = employees.map(e => {
      const { budget, spent } = computeEmployeeUtil(e.id);
      return { id: e.id, name: e.name, budget, spent, variance: budget - spent };
    });
    return report;
  }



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
                Expense Management
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">Budget tracking, expense reporting & financial oversight</p>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 font-medium">
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </header>

        <div className="flex gap-6">
          <div className="w-80 flex-shrink-0">
            <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5" />
              <div className="relative p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl">
                    💰
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Budget Overview</h2>
                </div>
                <div className="mt-3">
                  <h3 className="font-medium">Employees</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {employees.map(emp => {
                      const util = computeEmployeeUtil(emp.id);
                      return (
                        <li key={emp.id} className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold">{emp.name}</div>
                            <div className="text-xs text-muted">Budget: ${emp.budget} • Spent: ${util.spent}</div>
                          </div>
                          <div className="text-sm font-medium" style={{color: util.remaining < 0 ? '#dc2626' : '#059669'}}>${Math.max(0, util.remaining)}</div>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="mt-3">
                    <h4 className="text-sm font-medium">Add employee</h4>
                    <div className="flex gap-2 mt-2">
                      <input placeholder="Name" className="border p-1 text-sm flex-1" onKeyDown={(e)=>{ if(e.key==='Enter'){ const name=e.target.value; const budget=e.target.nextSibling.value; if(name&&budget){ addEmployee(name,budget); e.target.value=''; e.target.nextSibling.value=''; } } }} />
                      <input placeholder="Budget" type="number" className="border p-1 text-sm w-20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5" />
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl">
                      📈
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Expense Tracking</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-2">

                      <select value={filter.status} onChange={e=>setFilter(f=>({...f, status:e.target.value}))} className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium">
                        <option value="all">All</option>
                        <option value="flagged">Flagged</option>
                        <option value="unsubmitted">Unsubmitted</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      {checkPermission(PERMISSIONS.EXPORT_EXPENSES) && (
                        <>
                          <button type="button" onClick={exportCSV} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                            📊 Export CSV
                          </button>
                          <button type="button" onClick={exportPDF} className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 text-sm font-medium">
                            📝 Print/PDF
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-6">
                      <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm">
                          +
                        </span>
                        Add New Expense
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <input className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Date" type="date" value={newExpense.date} onChange={e=>setNewExpense({...newExpense, date:e.target.value})} />
                        <select className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" value={newExpense.employeeId} onChange={e=>setNewExpense({...newExpense, employeeId:e.target.value})}>
                          <option value="">Select employee</option>
                          {employees.map(emp=> <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                        </select>
                        <select className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" value={newExpense.tripId} onChange={e=>setNewExpense({...newExpense, tripId:e.target.value})}>
                          <option value="">Link to trip (optional)</option>
                          {trips.map(t=> <option key={t.id} value={t.id}>{t.title || t.id}</option>)}
                        </select>
                        <input className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Amount ($)" type="number" value={newExpense.amount} onChange={e=>setNewExpense({...newExpense, amount:e.target.value})} />
                        <input className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Category" value={newExpense.category} onChange={e=>setNewExpense({...newExpense, category:e.target.value})} />
                        <input className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" placeholder="Receipt URL" value={newExpense.receiptUrl} onChange={e=>setNewExpense({...newExpense, receiptUrl:e.target.value})} />
                      </div>
                      {checkPermission(PERMISSIONS.CREATE_EXPENSE) && (
                        <div className="mt-4 flex items-center gap-3">
                          <button type="button" className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium" onClick={addExpense}>
                            ✨ Add Expense
                          </button>
                          <label className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium cursor-pointer">
                            📎 Upload Receipt
                            <input type="file" ref={fileRef} className="hidden" onChange={(e)=>{ const f = e.target.files && e.target.files[0]; if(f){ const url = URL.createObjectURL(f); setNewExpense(ne=>({...ne, receiptUrl: url, submitted:true})); } }} />
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      <h4 className="font-medium">Expense list</h4>
                      <div className="mt-2 space-y-2 max-h-80 overflow-auto">
                        {expenses.filter(x => {
                          if(filter.status === 'flagged' && !x.flagged) return false;
                          if(filter.status === 'unsubmitted' && x.submitted) return false;
                          return true;
                        }).map(x => (
                          <div key={x.id} className="p-2 border rounded flex items-center justify-between">
                            <div>
                              <div className="font-semibold">${x.amount} — {x.category}</div>
                              <div className="text-xs text-muted">{x.date}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              {!x.submitted && checkPermission(PERMISSIONS.APPROVE_EXPENSE) && (
                                <button type="button" className="px-2 py-0.5 border rounded text-xs" onClick={() => updateExpense(x.id, { submitted: true })}>Mark submitted</button>
                              )}
                              {checkPermission(PERMISSIONS.APPROVE_EXPENSE) && (
                                <button type="button" className="px-2 py-0.5 border rounded text-xs" onClick={() => updateExpense(x.id, { flagged: !x.flagged })}>{x.flagged ? 'Unflag' : 'Flag'}</button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="elevated p-3">
                      <h4 className="font-medium">Variance report</h4>
                      <div className="mt-2 text-sm">
                        {varianceReport().map(r => (
                          <div key={r.id} className="flex items-center justify-between py-2 border-b">
                            <div>
                              <div className="font-semibold">{r.name}</div>
                              <div className="text-xs text-muted">Budget ${r.budget} • Spent ${r.spent}</div>
                            </div>
                            <div style={{color: r.variance < 0 ? '#dc2626' : '#059669' }}>${r.variance}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}