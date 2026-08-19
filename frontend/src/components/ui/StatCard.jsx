import React from 'react';
import { cn } from '@/utils/cn';

/**
 * StatCard Component matching Slitch specs:
 * White surface card with a 12px radius.
 * Structure: Top-left icon, Top-right Title, Center Value (Headline-lg), Bottom Delta (JetBrains Mono)
 */
export const StatCard = ({
  icon: IconComponent,
  iconName,
  title,
  value,
  delta,
  deltaType = 'positive',
  subtext,
  className,
}) => {
  return (
    <div className={cn('bg-white border border-slate-200 rounded-card shadow-soft p-5 flex flex-col justify-between transition-all duration-150 hover:shadow-hover', className)}>
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
          {IconComponent ? (
            <IconComponent className="w-5 h-5 text-slate-600 stroke-[2px]" />
          ) : iconName ? (
            <span className="material-symbols-outlined text-xl text-slate-600">{iconName}</span>
          ) : null}
        </div>
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider font-sans">
          {title}
        </span>
      </div>

      <div className="mt-4 mb-2">
        <div className="text-2xl lg:text-3xl font-bold text-slate-900 font-headline-lg tracking-tight">
          {value}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs font-mono">
        {delta && (
          <span
            className={cn(
              'font-semibold inline-flex items-center',
              deltaType === 'positive' ? 'text-emerald-600' : deltaType === 'negative' ? 'text-rose-600' : 'text-slate-500'
            )}
          >
            {delta}
          </span>
        )}
        {subtext && <span className="text-slate-400 font-sans">{subtext}</span>}
      </div>
    </div>
  );
};

export default StatCard;
