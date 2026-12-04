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
    const duration = 1500;
    let frameId = 0;
    let fallbackId = 0;

    const finish = () => {
      if (completed.current) return;
      completed.current = true;
      setIsExiting(true);
      completionTimer.current = window.setTimeout(onComplete, 200);
    };

    const tick = (now: number) => {
      const percent = Math.max(0, Math.min(100, Math.round(((now - startedAt) / duration) * 100)));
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
        <div className="flex h-16 w-28 items-center justify-center rounded-full bg-[#111827] shadow-[0_12px_30px_rgba(23,33,29,.22)]">
          <svg width="56" height="40" viewBox="0 0 56 40" fill="none" aria-hidden="true" className="preloader-vehicle">
            <path d="M7 25h42l-4-10a4 4 0 0 0-3.8-2.7H17.2a4 4 0 0 0-3.8 2.7L7 25Z" stroke="#F59E0B" strokeWidth="2.3" strokeLinejoin="round" />
            <path d="M14 25v4h28v-4M18 17h20l3 7H15l3-7Z" stroke="#FBBF24" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="17" cy="30" r="3" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="39" cy="30" r="3" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
            <path d="M23 12V8h10v4" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <span className="mt-5 rounded-full border border-slate-300/70 bg-white/60 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[.19em] text-slate-600 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          HALDWANI • COST SHARE &amp; CAMPUS GATE PASS
        </span>
        <h1 className="mt-6 font-display text-5xl font-extrabold leading-[.98] tracking-[-.07em] sm:text-7xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          Going the same way?
        </h1>
        <p className="mt-4 font-display text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300 sm:text-2xl">सीट खाली है? साथ चलो।</p>

        <div className="boot-campus-scene" aria-hidden="true">
          <div className="boot-campus-ground" />
          <div className="boot-campus-road" />
          <div className="boot-campus-gate">
            <span className="boot-campus-gate-label">AMRAPALI • GATE 1</span>
            <span className="boot-campus-barrier" />
          </div>
          <div className="boot-campus-vehicle">
            <svg width="40" height="27" viewBox="0 0 56 40" fill="none">
              <path d="M7 25h42l-4-10a4 4 0 0 0-3.8-2.7H17.2a4 4 0 0 0-3.8 2.7L7 25Z" stroke="#FDE68A" strokeWidth="2.3" strokeLinejoin="round" />
              <path d="M14 25v4h28v-4M18 17h20l3 7H15l3-7Z" stroke="#FDE68A" strokeWidth="2" strokeLinejoin="round" />
              <path d="M23 12V8h10v4" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="boot-campus-pin" />
          <div className="boot-campus-caption">
            <span>KALADHUNGI ROAD</span>
            <span>GATE 1 · HALDWANI</span>
          </div>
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
