import React from 'react';
export { PageSkeleton } from './PageSkeleton';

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
