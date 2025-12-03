import React, { useState, useEffect } from 'react';

export default function ThemeToggle(){
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('siteTheme') || 'light' } catch { return 'light' }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      document.body.setAttribute('data-theme', theme);
      localStorage.setItem('siteTheme', theme);
    } catch (e) {}
  }, [theme]);

  function toggleTheme(){
    setTheme(current => current === 'light' ? 'dark' : 'light');
  }

  return (
    <button 
      type="button"
      onClick={toggleTheme}
      className="px-3 py-2 rounded-lg transition-all duration-300 hover:scale-110"
      style={{
        backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
        color: theme === 'dark' ? '#f9fafb' : '#1f2937',
        border: '1px solid ' + (theme === 'dark' ? '#4b5563' : '#d1d5db')
      }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}
 