import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ApiService from './services/api';

export default function Reports(){
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function exportTripsCSV() {
    setLoading(true);
    try {
      const trips = await ApiService.getTrips();
      const csvContent = [
        ['ID', 'Requester', 'Department', 'Destination', 'Start Date', 'End Date', 'Status', 'Cost'],
        ...trips.map(t => [t.id, t.requester, t.department, t.destination, t.start_date, t.end_date, t.status, t.cost_estimate])
      ].map(row => row.map(field => `"${field || ''}"`).join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trips-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Export failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function generateExpensePDF() {
    setLoading(true);
    try {
      const expenses = await ApiService.getExpenses();
      const kpis = await ApiService.getKpis();
      
      const reportContent = `
        <html><head><title>Expense Report</title><style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .summary { background: #f9f9f9; padding: 15px; margin: 20px 0; }
        </style></head><body>
          <h1>Expense Summary Report</h1>
          <div class="summary">
            <h3>Summary</h3>
            <p>Total Expenses: $${kpis.totalSpend?.toLocaleString() || 0}</p>
            <p>Airfare: $${kpis.airfare?.toLocaleString() || 0}</p>
            <p>Hotels: $${kpis.hotels?.toLocaleString() || 0}</p>
            <p>Transport: $${kpis.cars?.toLocaleString() || 0}</p>
          </div>
          <table>
            <tr><th>Date</th><th>Employee</th><th>Category</th><th>Amount</th><th>Status</th></tr>
            ${expenses.map(e => `<tr><td>${e.date}</td><td>${e.employee_id}</td><td>${e.category}</td><td>$${e.amount}</td><td>${e.submitted ? 'Submitted' : 'Draft'}</td></tr>`).join('')}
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

  async function exportDestinationsXLSX() {
    setLoading(true);
    try {
      const destinations = await ApiService.getTopDestinations(20);
      const trips = await ApiService.getTrips();
      
      const csvContent = [
        ['Destination', 'Trip Count', 'Percentage'],
        ...destinations.map(d => {
          const percentage = ((d.value / trips.length) * 100).toFixed(1);
          return [d.label, d.value, `${percentage}%`];
        })
      ].map(row => row.map(field => `"${field || ''}"`).join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `destinations-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Export failed: ' + error.message);
    } finally {
      setLoading(false);
    }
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
                    Reports Hub
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-300">Comprehensive reporting & data export center</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-2 border border-gray-200/50 dark:border-gray-700/50">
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
                  📈
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Available Reports</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">📄</span>
                    <h3 className="font-semibold">Trip Reports</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Export comprehensive trip data and analytics</p>
                  <button type="button" onClick={exportTripsCSV} disabled={loading} className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium disabled:opacity-50">
                    {loading ? 'Exporting...' : 'Export Trips CSV'}
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">💰</span>
                    <h3 className="font-semibold">Expense Summary</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Detailed expense reports and budget analysis</p>
                  <button type="button" onClick={generateExpensePDF} disabled={loading} className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium disabled:opacity-50">
                    {loading ? 'Generating...' : 'Generate PDF'}
                  </button>
                </div>

                <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">🌍</span>
                    <h3 className="font-semibold">Destinations</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Top destinations and travel patterns</p>
                  <button type="button" onClick={exportDestinationsXLSX} disabled={loading} className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm font-medium disabled:opacity-50">
                    {loading ? 'Exporting...' : 'Export XLSX'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
