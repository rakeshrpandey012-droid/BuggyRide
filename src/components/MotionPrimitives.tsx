import React from 'react';

export const PageSkeleton: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    aria-label="Loading page"
    className="mx-auto w-full max-w-[1440px] space-y-6 py-6"
  >
    <span className="sr-only">Loading page content…</span>
    <div className="h-8 w-2/3 max-w-sm rounded-lg animate-shimmer" />
    <div className="h-4 w-full max-w-xl rounded-md animate-shimmer" />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map(index => (
        <div
          key={index}
          className="min-h-44 rounded-2xl border border-slate-200/70 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/70"
        >
          <div className="mb-5 h-10 w-10 rounded-xl animate-shimmer" />
          <div className="mb-3 h-4 w-3/4 rounded-md animate-shimmer" />
          <div className="h-3 w-full rounded-md animate-shimmer" />
          <div className="mt-2 h-3 w-2/3 rounded-md animate-shimmer" />
        </div>
      ))}
    </div>
  </div>
);

export const PageTransition: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`animate-page-enter ${className}`}>{children}</div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  index?: number;
  className?: string;
}> = ({ children, index = 0, className = '' }) => (
  <div
    className={`stagger-item ${className}`}
    style={{ '--stagger': index } as React.CSSProperties}
  >
    {children}
  </div>
);

export const InteractiveCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 rounded-2xl shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${className}`}
  >
    {children}
  </div>
);
