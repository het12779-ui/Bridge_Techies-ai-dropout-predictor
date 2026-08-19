import React from 'react';
import { 
  Users, 
  AlertTriangle, 
  AlertOctagon, 
  ShieldCheck, 
  Activity, 
  TrendingDown, 
  TrendingUp,
  UserCheck
} from 'lucide-react';

const StatsCards = ({ stats }) => {
  const cards = [
    {
      title: 'Total Tracked Students',
      value: stats?.total_students || 0,
      trend: 'Active Semester Cohort',
      icon: Users,
      color: 'sky',
      border: 'border-sky-500/20',
      bg: 'bg-sky-500/10',
      textColor: 'text-sky-400'
    },
    {
      title: 'High Risk (Red Tier)',
      value: stats?.red_count || 0,
      trend: `${stats?.red_trend || -4.2}% vs last month`,
      trendIcon: TrendingDown,
      trendGood: true,
      icon: AlertOctagon,
      color: 'rose',
      border: 'border-rose-500/30 ring-1 ring-rose-500/20',
      bg: 'bg-rose-500/10',
      textColor: 'text-rose-400'
    },
    {
      title: 'Moderate Risk (Amber Tier)',
      value: stats?.amber_count || 0,
      trend: `${stats?.amber_trend || -2.1}% vs last month`,
      trendIcon: TrendingDown,
      trendGood: true,
      icon: AlertTriangle,
      color: 'amber',
      border: 'border-amber-500/30 ring-1 ring-amber-500/20',
      bg: 'bg-amber-500/10',
      textColor: 'text-amber-400'
    },
    {
      title: 'Safe / Low Risk (Green Tier)',
      value: stats?.green_count || 0,
      trend: `+${stats?.green_trend || 6.3}% retention gain`,
      trendIcon: TrendingUp,
      trendGood: true,
      icon: ShieldCheck,
      color: 'emerald',
      border: 'border-emerald-500/30 ring-1 ring-emerald-500/20',
      bg: 'bg-emerald-500/10',
      textColor: 'text-emerald-400'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, idx) => {
        const Icon = c.icon;
        const TrendIcon = c.trendIcon;
        return (
          <div
            key={idx}
            className={`p-5 rounded-2xl glass-card border ${c.border} flex flex-col justify-between transition-all hover:translate-y-[-2px] hover:shadow-lg`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">{c.title}</span>
              <div className={`p-2.5 rounded-xl ${c.bg}`}>
                <Icon className={`w-5 h-5 ${c.textColor}`} />
              </div>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold text-white tracking-tight">
                {c.value.toLocaleString()}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                {TrendIcon && (
                  <TrendIcon className={`w-3.5 h-3.5 ${c.trendGood ? 'text-emerald-400' : 'text-rose-400'}`} />
                )}
                <span>{c.trend}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
