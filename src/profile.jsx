import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './theme-toggle';
import Sidebar from './components/Sidebar';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('currentUser')) || { name: 'Admin Name', email: 'admin@example.com' } } catch { return { name: 'Admin Name', email: 'admin@example.com' } }
  });

  return (
    <div className="min-h-screen app-root p-8 font-sans" style={{background: 'var(--bg)', color: 'var(--card-text)'}}>
      <div className="flex gap-6 max-w-[1400px] mx-auto">
        <Sidebar />
        <main className={`dashboard-main flex-1 animate-slide-in`}>
          <div className="max-w-[1160px] mx-auto">
        {/* Enhanced Header */}
        <header className="mb-8 relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-pink-600/10 to-rose-600/10" />
          <div className="relative p-8 flex items-center justify-between">
            <div className="space-y-3">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">
                Profile Settings
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">Manage your personal information & preferences</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-200/50 dark:border-gray-700/50">
                <ThemeToggle />
              </div>
              <button onClick={() => navigate('/')} className="px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 font-medium">
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </header>
        
        {/* Enhanced Profile Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5" />
          <div className="relative p-8">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  User Information
                </h2>
                <p className="text-gray-600 dark:text-gray-400">Update your personal details and contact information</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  👤 Full Name
                </label>
                <input 
                  type="text" 
                  value={user.name}
                  onChange={(e) => setUser({...user, name: e.target.value})}
                  className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-lg"
                  placeholder="Enter your full name"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  📧 Email Address
                </label>
                <input 
                  type="email" 
                  value={user.email}
                  onChange={(e) => setUser({...user, email: e.target.value})}
                  className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-lg"
                  placeholder="your.email@company.com"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  🏢 Department
                </label>
                <select className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-lg">
                  <option>Sales</option>
                  <option>Marketing</option>
                  <option>Engineering</option>
                  <option>HR</option>
                  <option>Finance</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  📱 Phone Number
                </label>
                <input 
                  type="tel" 
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-4 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 text-lg"
                />
              </div>
            </div>
            
            <div className="mt-10 flex gap-6 justify-center">
              <button 
                onClick={() => {
                  localStorage.setItem('currentUser', JSON.stringify(user));
                  alert('Profile updated successfully!');
                }}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl hover:shadow-xl transition-all duration-300 font-semibold text-lg flex items-center gap-2"
              >
                ✨ Save Changes
              </button>
              <button 
                onClick={() => navigate('/')}
                className="px-8 py-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 font-semibold text-lg"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (confirm('Are you sure you want to logout?')) {
                    localStorage.removeItem('currentRole');
                    localStorage.removeItem('currentUser');
                    localStorage.removeItem('isAuthenticated');
                    localStorage.removeItem('td_trips_v1');
                    localStorage.removeItem('td_expenses');
                    navigate('/login', { replace: true });
                  }
                }}
                className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-2xl hover:shadow-xl transition-all duration-300 font-semibold text-lg flex items-center gap-2"
              >
                🚪 Logout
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