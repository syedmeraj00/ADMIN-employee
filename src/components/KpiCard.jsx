// KPI Card Component with real-time updates
import React from 'react';

export default function KpiCard({ title, value, subtitle, icon, color = 'bg-slate-900', onClick, loading = false }) {
  return (
    <div 
      className={`elevated p-4 flex flex-col items-center ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {icon && (
        <div className={`rounded-full ${color} text-white w-12 h-12 flex items-center justify-center mb-3`}>
          {icon}
        </div>
      )}
      <div className="text-2xl font-semibold">
        {loading ? '...' : typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div className="text-sm muted-text mt-1">{title}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
    </div>
  );
}