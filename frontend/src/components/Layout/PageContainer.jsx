import React from 'react';
import { cn } from '@/utils/cn';

/**
 * PageContainer with 1440px max-width container and strict 24px gutter padding
 */
export const PageContainer = ({
  children,
  className,
  title,
  subtitle,
  actions,
}) => {
  return (
    <div className={cn('p-4 lg:p-6 max-w-[1440px] mx-auto w-full flex flex-col gap-6 animate-fade-in-up', className)}>
      {(title || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <div>
            {title && (
              <h1 className="text-xl lg:text-2xl font-bold text-slate-900 font-headline-md tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs lg:text-sm text-slate-500 font-body-sm mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default PageContainer;
