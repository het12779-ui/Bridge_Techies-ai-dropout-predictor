import React from 'react';
import { cn } from '@/utils/cn';

/**
 * Card Component matching Level 1 Surface (White, 12px radius, 1px slate-200 border, soft shadow)
 */
export const Card = ({
  children,
  className,
  hoverable = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200 rounded-card shadow-soft p-5 transition-all duration-150',
        hoverable && 'hover:shadow-hover hover:border-slate-300 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className, ...props }) => (
  <div className={cn('flex items-center justify-between pb-3 border-b border-slate-100 mb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className, ...props }) => (
  <h3 className={cn('text-base font-semibold text-slate-900 font-headline-sm', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className, ...props }) => (
  <p className={cn('text-xs text-slate-500 font-body-sm mt-0.5', className)} {...props}>
    {children}
  </p>
);

export const CardContent = ({ children, className, ...props }) => (
  <div className={cn('w-full', className)} {...props}>
    {children}
  </div>
);

export default Card;
