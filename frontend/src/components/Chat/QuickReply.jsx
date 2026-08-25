import React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * QuickReply chips for rapid simulated student responses and suggested tutor prompts
 */
export const QuickReply = ({
  options = [],
  onSelect,
  disabled = false,
  title = "Suggested Prompts:",
  className,
}) => {
  if (!options || !options.length) return null;

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto py-2.5 px-1 no-scrollbar', className)}>
      {title && (
        <span className="text-xs font-semibold text-slate-500 shrink-0 select-none flex items-center gap-1.5 px-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          {title}
        </span>
      )}
      {options.map((opt, idx) => {
        const text = typeof opt === 'string' ? opt : opt.label;
        const icon = typeof opt === 'object' && opt.icon ? opt.icon : null;
        const IconComponent = icon;

        return (
          <button
            key={idx}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(text)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/80 text-slate-700 hover:text-blue-700 text-xs font-medium rounded-full transition-all duration-150 active:scale-95 shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {IconComponent && <IconComponent className="w-3.5 h-3.5 text-blue-500" />}
            <span>{text}</span>
          </button>
        );
      })}
    </div>
  );
};

export default QuickReply;
