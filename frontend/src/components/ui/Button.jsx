import React, { forwardRef } from 'react';
import { cn } from '@/utils/cn';

/**
 * Button Primitive matching Slitch design system
 * @param {'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'} variant
 * @param {'sm' | 'md' | 'lg'} size
 */
export const Button = forwardRef(({
  children,
  className,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  type = 'button',
  ...props
}, ref) => {
  const variantStyles = {
    primary: 'bg-primary-container text-on-primary hover:bg-slate-800 active:scale-[0.98] shadow-sm',
    secondary: 'bg-white text-on-surface border border-outline-variant hover:bg-surface-container-low active:scale-[0.98] shadow-soft',
    outline: 'bg-transparent text-on-surface border border-outline hover:bg-surface-container active:scale-[0.98]',
    danger: 'bg-error text-on-error hover:bg-red-700 active:scale-[0.98] shadow-sm',
    accent: 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-sm',
    ghost: 'bg-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
  };

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs font-medium rounded-button gap-1.5',
    md: 'h-10 px-4 text-sm font-medium rounded-button gap-2',
    lg: 'h-11 px-5 text-base font-medium rounded-button gap-2.5',
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-button transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
