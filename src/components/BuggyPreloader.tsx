import React, { useEffect, useRef, useState } from 'react';

interface BuggyPreloaderProps {
  onComplete: () => void;
}

export const BuggyPreloader: React.FC<BuggyPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const completed = useRef(false);
  const completionTimer = useRef<number | null>(null);

  useEffect(() => {
    const startedAt = performance.now();
    const duration = 1400;
    let frameId = 0;
    let fallbackId = 0;

    const finish = () => {
      if (completed.current) return;
      completed.current = true;
      setIsExiting(true);
      completionTimer.current = window.setTimeout(onComplete, 200);
    };

    const tick = (now: number) => {
      const percent = Math.min(100, Math.round(((now - startedAt) / duration) * 100));
      setProgress(percent);
      if (percent < 100) frameId = window.requestAnimationFrame(tick);
      else finish();
    };

    frameId = window.requestAnimationFrame(tick);
    fallbackId = window.setTimeout(() => {
      if (completed.current) return;
      completed.current = true;
      setProgress(100);
      setIsExiting(true);
      onComplete();
    }, 2000);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(fallbackId);
      if (completionTimer.current !== null) window.clearTimeout(completionTimer.current);
    };
  }, [onComplete]);

  const skip = () => {
    if (completed.current) return;
    completed.current = true;
    setIsExiting(true);
    completionTimer.current = window.setTimeout(onComplete, 180);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F0] px-5 text-[#17211D] transition duration-300 dark:bg-[#090D16] dark:text-white ${isExiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'opacity-100'}`}
      role="dialog"
      aria-modal="true"
      aria-label="BuggyRide introduction"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(16,185,129,.12),transparent_58%)]" />
      <button type="button" onClick={skip} className="absolute right-5 top-5 rounded-full border border-slate-300/70 bg-white/70 px-4 py-2 text-[11px] font-bold text-slate-600 shadow-sm backdrop-blur transition hover:border-emerald-500 hover:text-emerald-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-emerald-300 sm:right-8 sm:top-8">
        Skip <span aria-hidden="true" className="ml-1">↗</span>
      </button>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#17211D] shadow-[0_12px_30px_rgba(23,33,29,.22)] dark:bg-emerald-400">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M5 19.5h22l-2.2-6.2a3 3 0 0 0-2.8-2H10a3 3 0 0 0-2.8 2L5 19.5Z" fill="#F5B849" />
            <path d="M8 19.5h16v4H8z" fill="#10B981" />
            <path d="M10 14h12l1.5 4H8.5z" fill="#E9F3E9" />
            <circle cx="10" cy="24" r="2.5" fill="#F8F5EA" stroke="#17211D" strokeWidth="1.5" />
            <circle cx="22" cy="24" r="2.5" fill="#F8F5EA" stroke="#17211D" strokeWidth="1.5" />
          </svg>
        </div>
        <span className="mt-5 rounded-full border border-slate-300/70 bg-white/60 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[.19em] text-slate-600 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          HALDWANI • COST SHARE &amp; CAMPUS GATE PASS
        </span>
        <h1 className="mt-6 font-display text-5xl font-extrabold leading-[.98] tracking-[-.07em] sm:text-7xl">
          Going the same way?
        </h1>
        <p className="mt-4 font-display text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300 sm:text-2xl">सीट खाली है? साथ चलो।</p>

        <div className="mt-10 flex h-24 w-full max-w-md items-end justify-center gap-2 overflow-hidden" aria-hidden="true">
          <div className="relative h-14 w-44 overflow-hidden rounded-xl border border-slate-300/70 bg-[#D9D5C9] dark:border-white/10 dark:bg-[#172235]">
            <div className="absolute inset-y-0 left-0 w-1/2 bg-emerald-800/10 dark:bg-emerald-400/10" />
            <div className="absolute left-1/2 top-1/2 h-1 w-20 -translate-x-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/90" />
            <div className="preloader-buggy absolute left-2 top-1/2 flex h-7 w-12 -translate-y-1/2 items-center justify-center rounded-lg border border-emerald-900/20 bg-emerald-500 shadow-lg">
              <span className="h-3 w-6 rounded-sm bg-[#F7F1DE]" />
              <i className="absolute -bottom-1 left-1.5 h-2.5 w-2.5 rounded-full border border-emerald-500 bg-slate-900" />
              <i className="absolute -bottom-1 right-1.5 h-2.5 w-2.5 rounded-full border border-emerald-500 bg-slate-900" />
            </div>
          </div>
          <span className="mb-1 h-1.5 w-1.5 rounded-full bg-amber-500" />
          <span className="mb-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="mb-1 h-1.5 w-1.5 rounded-full bg-[#D6634A]" />
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-8 z-10 mx-auto max-w-2xl sm:bottom-10">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[.15em] text-slate-500 dark:text-slate-400">
          <span>Ready</span><span>{progress}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-slate-300/70 dark:bg-white/10" role="progressbar" aria-label="Loading BuggyRide" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-400 transition-[width] duration-75" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};
