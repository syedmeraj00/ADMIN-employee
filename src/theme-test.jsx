import React from 'react';
import ThemeToggle from './theme-toggle';

export default function ThemeTest() {
  return (
    <div style={{ background: 'var(--bg)', color: 'var(--card-text)', minHeight: '100vh', padding: '2rem' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Dark Theme Test</h1>
          <ThemeToggle />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="elevated p-6">
            <h2 className="text-xl font-semibold mb-4">Card Example</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>
              This card should adapt to both light and dark themes automatically.
            </p>
            <button className="btn btn-primary">Primary Button</button>
          </div>
          
          <div className="elevated p-6">
            <h2 className="text-xl font-semibold mb-4">Form Elements</h2>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Text input" 
                className="w-full p-2 border rounded"
                style={{ background: 'var(--card)', color: 'var(--card-text)', borderColor: 'rgba(241,245,249,0.1)' }}
              />
              <select 
                className="w-full p-2 border rounded"
                style={{ background: 'var(--card)', color: 'var(--card-text)', borderColor: 'rgba(241,245,249,0.1)' }}
              >
                <option>Option 1</option>
                <option>Option 2</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="elevated p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Table Example</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left" style={{ color: 'var(--muted)' }}>
                <th className="pb-2">Name</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t" style={{ borderColor: 'rgba(241,245,249,0.1)' }}>
                <td className="py-2">John Doe</td>
                <td className="py-2">Active</td>
                <td className="py-2">$1,234</td>
              </tr>
              <tr className="border-t" style={{ borderColor: 'rgba(241,245,249,0.1)' }}>
                <td className="py-2">Jane Smith</td>
                <td className="py-2">Pending</td>
                <td className="py-2">$5,678</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}