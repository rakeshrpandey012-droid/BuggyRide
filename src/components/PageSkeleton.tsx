import React from 'react';

interface PageSkeletonProps {
  variant?: 'default' | 'map' | 'cards';
  cards?: number;
}

export const PageSkeleton: React.FC<PageSkeletonProps> = ({
  variant = 'default',
  cards = 3,
}) => {
  const cardCount = Math.max(1, Math.min(cards, 6));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6"
    >
      <style>{`
        @keyframes br-skeleton-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes br-skeleton-enter {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .br-shimmer-box {
          position: relative;
          overflow: hidden;
          background-color: rgba(203, 213, 225, 0.55);
        }
        .dark .br-shimmer-box {
          background-color: rgba(30, 41, 59, 0.72);
        }
        .br-shimmer-box::after {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-100%);
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.45),
            rgba(16, 185, 129, 0.08),
            transparent
          );
          animation: br-skeleton-sweep 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .dark .br-shimmer-box::after {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.07),
            rgba(52, 211, 153, 0.08),
            transparent
          );
        }
        .br-skel-enter {
          animation: br-skeleton-enter 0.28s ease-out both;
        }
      `}</style>

      <span className="sr-only">Loading page content…</span>

      {/* Header & Pill Skeleton */}
      <div className="br-skel-enter flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="br-shimmer-box h-5 w-36 rounded-full" />
          <div className="br-shimmer-box h-8 w-64 max-w-[75vw] rounded-xl sm:w-80" />
          <div className="br-shimmer-box h-4 w-80 max-w-[85vw] rounded-lg sm:w-[28rem]" />
        </div>
        <div className="flex gap-2">
          <div className="br-shimmer-box h-10 w-24 rounded-full" />
          <div className="br-shimmer-box h-10 w-28 rounded-full" />
        </div>
      </div>

      {/* Hero / Map / Stage Skeleton */}
      <div
        className={`br-skel-enter w-full rounded-[2rem] border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/85 sm:p-6 ${
          variant === 'map' ? 'h-72 sm:h-80' : 'h-52 sm:h-60'
        }`}
        style={{ animationDelay: '60ms' }}
      >
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/60 bg-[#FAF7F0]/80 p-4 dark:border-white/5 dark:bg-[#090D16]/70">
          <div className="flex items-center justify-between">
            <div className="br-shimmer-box h-6 w-40 rounded-lg" />
            <div className="br-shimmer-box h-6 w-24 rounded-full" />
          </div>
          <div className="br-shimmer-box my-auto h-24 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-3">
            <div className="br-shimmer-box h-9 rounded-xl" />
            <div className="br-shimmer-box h-9 rounded-xl" />
            <div className="br-shimmer-box h-9 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cardCount }).map((_, index) => (
          <div
            key={index}
            className="br-skel-enter flex min-h-48 flex-col justify-between rounded-[2rem] border border-slate-200/80 bg-white/85 p-5 shadow-xs backdrop-blur-xl dark:border-white/10 dark:bg-[#111827]/85"
            style={{ animationDelay: `${110 + index * 55}ms` }}
          >
            <div className="flex items-center justify-between">
              <div className="br-shimmer-box h-11 w-11 rounded-2xl" />
              <div className="br-shimmer-box h-6 w-20 rounded-full" />
            </div>
            <div className="mt-5 space-y-2.5">
              <div className="br-shimmer-box h-4 w-3/4 rounded-md" />
              <div className="br-shimmer-box h-3 w-full rounded-md" />
              <div className="br-shimmer-box h-3 w-2/3 rounded-md" />
            </div>
            <div className="mt-5 flex items-center justify-between pt-2">
              <div className="br-shimmer-box h-7 w-24 rounded-lg" />
              <div className="br-shimmer-box h-8 w-28 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};