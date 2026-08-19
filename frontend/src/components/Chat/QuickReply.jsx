import React from 'react';
import { cn } from '@/utils/cn';

/**
 * QuickReply chips for rapid simulated student responses
 */
export const QuickReply = ({
  options = [],
  onSelect,
  disabled = false,
  className,
}) => {
  if (!options.length) return null;

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto py-2 px-1 no-scrollbar', className)}>
      <span className="text-xs font-medium text-slate-400 shrink-0 select-none">
        Simulate Response:
      </span>
      {options.map((opt, idx) => (
        <button
          key={idx}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(opt)}
          className="shrink-0 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-700 hover:text-blue-700 text-xs font-medium rounded-pill transition-all duration-150 active:scale-95 shadow-soft cursor-pointer disabled:opacity-50"
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

export default QuickReply;
