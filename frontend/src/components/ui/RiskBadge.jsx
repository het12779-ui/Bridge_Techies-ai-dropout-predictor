import React from 'react';
import { cn } from '@/utils/cn';

/**
 * RiskBadge Component
 * @param {'green' | 'amber' | 'red'} tier
 * @param {'sm' | 'md' | 'lg'} size
 */
export const RiskBadge = ({ tier = 'green', size = 'sm', showDot = true, className }) => {
  const normalizedTier = String(tier || '').toLowerCase().includes('red') || String(tier || '').toLowerCase().includes('high')
    ? 'red'
    : String(tier || '').toLowerCase().includes('amber') || String(tier || '').toLowerCase().includes('med')
    ? 'amber'
    : 'green';

  const tierStyles = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse-once',
  };

  const dotStyles = {
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-rose-500',
  };

  const sizeStyles = {
    sm: 'h-6 px-2.5 text-xs gap-1.5',
    md: 'h-7 px-3 text-xs gap-1.5',
    lg: 'h-8 px-3.5 text-sm gap-2',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const labelMap = {
    green: 'Low Risk',
    amber: 'Medium Risk',
    red: 'High Risk',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full border font-medium select-none shrink-0 whitespace-nowrap leading-none',
        tierStyles[normalizedTier],
        sizeStyles[size],
        className
      )}
    >
      {showDot && (
        <span
          className={cn(
            'rounded-full shrink-0',
            dotSizes[size],
            dotStyles[normalizedTier]
          )}
        />
      )}
      <span className="whitespace-nowrap leading-none">{labelMap[normalizedTier]}</span>
    </span>
  );
};

export default RiskBadge;
