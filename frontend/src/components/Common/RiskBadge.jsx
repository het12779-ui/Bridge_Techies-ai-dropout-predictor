import React from 'react';

const RiskBadge = ({ tier, score, showScore = true, size = "md" }) => {
  const getColors = () => {
    switch (tier?.toLowerCase()) {
      case 'red':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30 ring-rose-500/20';
      case 'amber':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30 ring-amber-500/20';
      case 'green':
      default:
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 ring-emerald-500/20';
    }
  };

  const getDotColor = () => {
    switch (tier?.toLowerCase()) {
      case 'red':
        return 'bg-rose-400 animate-pulse';
      case 'amber':
        return 'bg-amber-400';
      case 'green':
      default:
        return 'bg-emerald-400';
    }
  };

  const sizeClasses = size === "sm" 
    ? "px-2 py-0.5 text-xs" 
    : size === "lg" 
    ? "px-3.5 py-1.5 text-sm font-semibold" 
    : "px-2.5 py-1 text-xs font-medium";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ring-1 ${getColors()} ${sizeClasses}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${getDotColor()}`} />
      <span>{tier || 'Green'}</span>
      {showScore && score !== undefined && (
        <span className="font-mono opacity-80">({score}%)</span>
      )}
    </span>
  );
};

export default RiskBadge;
