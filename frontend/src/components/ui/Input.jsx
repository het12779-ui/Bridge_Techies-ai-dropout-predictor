import React, { forwardRef } from 'react';
import { cn } from '@/utils/cn';

/**
 * Input Primitive matching Slitch specs:
 * Height: 44px for standard, 36px for compact
 * Border: 1px solid slate-200, focus: 2px accent-blue ring
 */
export const Input = forwardRef(({
  label,
  error,
  helperText,
  className,
  size = 'md',
  id,
  type = 'text',
  ...props
}, ref) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const sizeStyles = {
    sm: 'h-9 px-3 text-xs',
    md: 'h-11 px-3.5 text-sm',
  };

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700 select-none">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        type={type}
        className={cn(
          'w-full bg-white border rounded-button font-sans text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-400',
          error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-slate-200 hover:border-slate-300',
          sizeStyles[size],
          className
        )}
        {...props}
      />
      {(error || helperText) && (
        <p className={cn('text-xs mt-0.5', error ? 'text-red-600 font-medium' : 'text-slate-500')}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
