import { memo } from 'react';

const KPICard = memo(({ icon, title, value, subtitle, gradient, bgGradient }) => (
  <div className={`group relative overflow-hidden rounded-2xl ${bgGradient} backdrop-blur-sm border border-white/20 dark:border-gray-700/30 hover:scale-105 transition-all duration-300`}>
    <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} rounded-full -translate-y-16 translate-x-16`} />
    <div className="relative p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${gradient.replace('/20', '')} flex items-center justify-center text-white text-xl`}>
          {icon}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{title}</div>
      </div>
      <div className={`text-3xl font-bold ${gradient.replace('bg-gradient-to-br', 'bg-gradient-to-r').replace('/20', '600').replace('/20', '600')} bg-clip-text text-transparent mb-2`}>
        {value}
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</div>
    </div>
  </div>
));

const KPICards = memo(({ filteredTrips, incidents, fmtMoney }) => (
  <div className="grid grid-cols-3 gap-6 mb-8">
    <KPICard
      icon="✈️"
      title="Total"
      value={filteredTrips.length}
      subtitle="Active Trips"
      gradient="bg-gradient-to-br from-blue-500/20 to-cyan-500/20"
      bgGradient="bg-gradient-to-br from-blue-500/10 to-cyan-500/10"
    />
    <KPICard
      icon="💰"
      title="Filtered"
      value={fmtMoney(filteredTrips.reduce((s,t)=>s+t.spend,0))}
      subtitle="Total Spend"
      gradient="bg-gradient-to-br from-emerald-500/20 to-teal-500/20"
      bgGradient="bg-gradient-to-br from-emerald-500/10 to-teal-500/10"
    />
    <KPICard
      icon="⚠️"
      title="Active"
      value={incidents.length}
      subtitle="Risk Incidents"
      gradient="bg-gradient-to-br from-red-500/20 to-pink-500/20"
      bgGradient="bg-gradient-to-br from-red-500/10 to-pink-500/10"
    />
  </div>
));

KPICard.displayName = 'KPICard';
KPICards.displayName = 'KPICards';

export default KPICards;