import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './theme-toggle';

export default function Settings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(() => {
    try {
      return {
        notifications: JSON.parse(localStorage.getItem('notificationSettings')) || {
          email: true, push: true, tripAlerts: true, expenseAlerts: true, riskAlerts: true
        },
        dashboard: JSON.parse(localStorage.getItem('dashboardSettings')) || {
          autoRefresh: true, refreshInterval: 30, defaultView: 'dashboard', showAnimations: true
        },
        privacy: JSON.parse(localStorage.getItem('privacySettings')) || {
          shareAnalytics: false, trackLocation: true, dataRetention: 90
        },
        display: JSON.parse(localStorage.getItem('displaySettings')) || {
          currency: 'USD', dateFormat: 'MM/DD/YYYY', timezone: 'UTC', language: 'en'
        }
      };
    } catch {
      return {
        notifications: { email: true, push: true, tripAlerts: true, expenseAlerts: true, riskAlerts: true },
        dashboard: { autoRefresh: true, refreshInterval: 30, defaultView: 'dashboard', showAnimations: true },
        privacy: { shareAnalytics: false, trackLocation: true, dataRetention: 90 },
        display: { currency: 'USD', dateFormat: 'MM/DD/YYYY', timezone: 'UTC', language: 'en' }
      };
    }
  });

  function updateSetting(category, key, value) {
    setSettings(prev => {
      const updated = { ...prev, [category]: { ...prev[category], [key]: value } };
      localStorage.setItem(`${category}Settings`, JSON.stringify(updated[category]));
      return updated;
    });
  }

  function resetSettings() {
    if (confirm('Reset all settings to defaults?')) {
      ['notificationSettings', 'dashboardSettings', 'privacySettings', 'displaySettings'].forEach(key => 
        localStorage.removeItem(key)
      );
      window.location.reload();
    }
  }

  function exportSettings() {
    const data = { settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dashboard-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-900/20 dark:to-purple-900/20 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 via-purple-600/10 to-pink-600/10" />
          <div className="relative p-8 flex items-center justify-between">
            <div className="space-y-3">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Settings Hub
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">Customize your dashboard experience & preferences</p>
            </div>
            <button onClick={() => navigate(-1)} className="px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 font-medium">
              ← Back to Dashboard
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5" />
            <div className="relative p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xl">
                  🔔
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Notifications</h2>
              </div>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>Email notifications</span>
                  <input type="checkbox" checked={settings.notifications.email} 
                    onChange={e => updateSetting('notifications', 'email', e.target.checked)} />
                </label>
                <label className="flex items-center justify-between">
                  <span>Push notifications</span>
                  <input type="checkbox" checked={settings.notifications.push} 
                    onChange={e => updateSetting('notifications', 'push', e.target.checked)} />
                </label>
                <label className="flex items-center justify-between">
                  <span>Trip alerts</span>
                  <input type="checkbox" checked={settings.notifications.tripAlerts} 
                    onChange={e => updateSetting('notifications', 'tripAlerts', e.target.checked)} />
                </label>
                <label className="flex items-center justify-between">
                  <span>Expense alerts</span>
                  <input type="checkbox" checked={settings.notifications.expenseAlerts} 
                    onChange={e => updateSetting('notifications', 'expenseAlerts', e.target.checked)} />
                </label>
                <label className="flex items-center justify-between">
                  <span>Risk alerts</span>
                  <input type="checkbox" checked={settings.notifications.riskAlerts} 
                    onChange={e => updateSetting('notifications', 'riskAlerts', e.target.checked)} />
                </label>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5" />
            <div className="relative p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xl">
                  📊
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Dashboard</h2>
              </div>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>Auto-refresh data</span>
                  <input type="checkbox" checked={settings.dashboard.autoRefresh} 
                    onChange={e => updateSetting('dashboard', 'autoRefresh', e.target.checked)} />
                </label>
                <div>
                  <label className="block text-sm mb-1">Refresh interval (seconds)</label>
                  <select value={settings.dashboard.refreshInterval} 
                    onChange={e => updateSetting('dashboard', 'refreshInterval', Number(e.target.value))}
                    className="w-full p-2 border rounded">
                    <option value={15}>15 seconds</option>
                    <option value={30}>30 seconds</option>
                    <option value={60}>1 minute</option>
                    <option value={300}>5 minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Default view</label>
                  <select value={settings.dashboard.defaultView} 
                    onChange={e => updateSetting('dashboard', 'defaultView', e.target.value)}
                    className="w-full p-2 border rounded">
                    <option value="dashboard">Dashboard</option>
                    <option value="analytics">Analytics</option>
                    <option value="trips">Trips</option>
                  </select>
                </div>
                <label className="flex items-center justify-between">
                  <span>Show animations</span>
                  <input type="checkbox" checked={settings.dashboard.showAnimations} 
                    onChange={e => updateSetting('dashboard', 'showAnimations', e.target.checked)} />
                </label>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5" />
            <div className="relative p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl">
                  🎨
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Display & Format</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Theme</label>
                  <ThemeToggle />
                </div>
                <div>
                  <label className="block text-sm mb-1">Currency</label>
                  <select value={settings.display.currency} 
                    onChange={e => updateSetting('display', 'currency', e.target.value)}
                    className="w-full p-2 border rounded">
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Date format</label>
                  <select value={settings.display.dateFormat} 
                    onChange={e => updateSetting('display', 'dateFormat', e.target.value)}
                    className="w-full p-2 border rounded">
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-1">Timezone</label>
                  <select value={settings.display.timezone} 
                    onChange={e => updateSetting('display', 'timezone', e.target.value)}
                    className="w-full p-2 border rounded">
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="Europe/London">London</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-orange-500/5" />
            <div className="relative p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-xl">
                  🔒
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">Privacy & Security</h2>
              </div>
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <span>Share analytics data</span>
                  <input type="checkbox" checked={settings.privacy.shareAnalytics} 
                    onChange={e => updateSetting('privacy', 'shareAnalytics', e.target.checked)} />
                </label>
                <label className="flex items-center justify-between">
                  <span>Track location for trips</span>
                  <input type="checkbox" checked={settings.privacy.trackLocation} 
                    onChange={e => updateSetting('privacy', 'trackLocation', e.target.checked)} />
                </label>
                <div>
                  <label className="block text-sm mb-1">Data retention (days)</label>
                  <select value={settings.privacy.dataRetention} 
                    onChange={e => updateSetting('privacy', 'dataRetention', Number(e.target.value))}
                    className="w-full p-2 border rounded">
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                    <option value={365}>1 year</option>
                    <option value={-1}>Forever</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex gap-6 justify-center">
          <button 
            onClick={exportSettings} 
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl hover:shadow-xl transition-all duration-300 font-semibold text-lg flex items-center gap-2"
          >
            📦 Export Settings
          </button>
          <button 
            onClick={resetSettings} 
            className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-2xl hover:shadow-xl transition-all duration-300 font-semibold text-lg flex items-center gap-2"
          >
            🔄 Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
}