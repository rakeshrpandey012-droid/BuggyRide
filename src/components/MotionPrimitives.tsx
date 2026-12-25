import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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

export const SpringReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const InteractiveCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 shadow-sm backdrop-blur-md transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 ${className}`}
  >
    {children}
  </div>
);
