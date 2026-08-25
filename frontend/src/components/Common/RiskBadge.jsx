import React from 'react';

const RiskBadge = ({ tier, score, showScore = true, size = "md" }) => {
  const rawTier = String(tier || 'green').toLowerCase();
  const normalizedTier = rawTier.includes('red') || rawTier.includes('high')
    ? 'red'
    : rawTier.includes('amber') || rawTier.includes('med')
    ? 'amber'
    : 'green';

  const getColors = () => {
    switch (normalizedTier) {
      case 'red':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'amber':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'green':
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getDotColor = () => {
    switch (normalizedTier) {
      case 'red':
        return 'bg-rose-500';
      case 'amber':
        return 'bg-amber-500';
      case 'green':
      default:
        return 'bg-emerald-500';
    }
  };

  const labelMap = {
    red: 'High Risk',
    amber: 'Medium Risk',
    green: 'Low Risk',
  };

  const label = labelMap[normalizedTier] || 'Low Risk';

  const sizeClasses = size === "sm" 
    ? "h-6 px-2.5 text-xs gap-1.5" 
    : size === "lg" 
    ? "h-8 px-3.5 text-sm font-semibold gap-2" 
    : "h-7 px-3 text-xs font-medium gap-1.5";

  return (
    <span className={`inline-flex items-center justify-center rounded-full border shrink-0 whitespace-nowrap leading-none ${getColors()} ${sizeClasses}`}>
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${getDotColor()}`} />
      <span className="whitespace-nowrap leading-none">{label}</span>
      {showScore && score !== undefined && (
        <span className="font-mono opacity-80 whitespace-nowrap">({score}%)</span>
      )}
    </span>
  );
};

export default RiskBadge;
