import React from 'react';

export const PageSkeleton: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    aria-label="Loading page"
    className="mx-auto w-full max-w-[1440px] space-y-6 py-6 animate-fade-in"
  >
    <span className="sr-only">Loading page content…</span>
    <div className="space-y-3">
      <div className="h-8 w-2/3 max-w-sm rounded-xl animate-shimmer" />
      <div className="h-4 w-full max-w-xl rounded-lg animate-shimmer" />
    </div>

    <div className="h-48 w-full rounded-3xl border border-slate-200/70 bg-white/60 p-6 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="h-full w-full rounded-2xl animate-shimmer" />
    </div>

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
