import React, { useEffect, useState } from 'react';
import { MapPin, ShieldCheck, FastForward } from 'lucide-react';

interface BuggyPreloaderProps {
  onComplete: () => void;
}

export const BuggyPreloader: React.FC<BuggyPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const telemetryMessages = [
    'Syncing Amrapali Gate 1 Geo-Fence...',
    'Connecting Haldwani Corridors...',
    'Gate 1 Boom Barrier Unlocked ✓',
  ];

  useEffect(() => {
    const start = performance.now();
    const duration = 1500;
    let frameId = 0;
    let exitTimer = 0;
    let hasCompleted = false;

    const finish = () => {
      if (hasCompleted) return;
      hasCompleted = true;
      setIsExiting(true);
      exitTimer = window.setTimeout(onComplete, 200);
    };

    const frame = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct >= 75) setPhase(2);
      else if (pct >= 38) setPhase(1);

      if (pct < 100) {
        frameId = requestAnimationFrame(frame);
      } else {
        finish();
      }
    };

    frameId = requestAnimationFrame(frame);

    const hardFallback = window.setTimeout(() => {
      setProgress(100);
      finish();
    }, 2000);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(exitTimer);
      clearTimeout(hardFallback);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(onComplete, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#090D16] text-[#F8FAFC] overflow-hidden select-none transition-all duration-300 ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="BuggyRide campus loading"
    >
      {/* Ambient Radial Mesh */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(16,185,129,0.14) 0%, rgba(245,158,11,0.05) 40%, transparent 70%)',
        }}
      />

      {/* Subtle Skip Button */}
      <button
        onClick={handleSkip}
        type="button"
        className="absolute top-6 right-6 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-gray-400 hover:text-white transition-colors cursor-pointer"
      >
        <span>Skip</span>
        <FastForward className="w-3 h-3" />
      </button>

      {/* 3D Isometric Perspective Stage */}
      <div
        className="relative w-full max-w-md h-64 flex items-center justify-center"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative w-80 h-44 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(52deg) rotateZ(-28deg)',
          }}
        >
          {/* Glowing Emerald Kaladhungi Road Track */}
          <div
            className="absolute inset-x-0 h-16 rounded-2xl bg-slate-900/90 border border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.25)] overflow-hidden"
            style={{ transform: 'translateZ(0px)' }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 inset-x-4 h-0.5 border-t-2 border-dashed border-emerald-400/60" />
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500/10 via-emerald-500/25 to-emerald-400/40 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* 3D Animated Emerald-and-White Electric Campus Buggy Gliding Along Kaladhungi Road */}
          <div
            className="absolute left-3 flex items-center gap-1 transition-transform duration-75"
            style={{
              transform: `translateX(${(progress / 100) * 195}px) translateZ(18px)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="relative w-16 h-8 rounded-xl bg-gradient-to-b from-white via-slate-100 to-emerald-500 border border-emerald-300 shadow-[0_12px_24px_rgba(16,185,129,0.55)] flex items-center justify-center">
              {/* Canopy & Windshield */}
              <div className="absolute -top-1.5 inset-x-2 h-2 rounded-t-lg bg-white/95 border border-emerald-300/60" />
              <div className="w-5 h-3.5 rounded bg-slate-900/90 border border-emerald-300/50" />
              {/* Wheels */}
              <div className="absolute -bottom-1 left-2 w-2.5 h-2.5 rounded-full bg-slate-950 border border-emerald-400" />
              <div className="absolute -bottom-1 right-2 w-2.5 h-2.5 rounded-full bg-slate-950 border border-emerald-400" />
              {/* Headlight Beam */}
              <div className="absolute -right-7 top-1/2 -translate-y-1/2 w-7 h-4 bg-gradient-to-r from-amber-300/90 to-transparent blur-[2px] rounded-full" />
            </div>
          </div>

          {/* 3D Amrapali University Gate 1 Boom Barrier */}
          <div
            className="absolute right-8 flex flex-col items-center"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(10px)',
            }}
          >
            <div className="w-4 h-4 rounded-sm bg-slate-800 border border-amber-400/60 shadow-lg" />
            <div
              className="origin-left w-16 h-2 rounded-full bg-gradient-to-r from-amber-500 via-red-500 to-amber-400 border border-white/30 shadow-md transition-transform duration-300"
              style={{
                transform: `translateZ(14px) translateX(6px) rotateY(${progress >= 65 ? -68 : 0}deg)`,
              }}
            />
          </div>

          {/* 3D Location Pin Locking Into Place */}
          <div
            className="absolute right-4 -top-6 flex items-center justify-center transition-all duration-300"
            style={{
              transform: `translateZ(36px) rotateZ(28deg) rotateX(-52deg) scale(${progress >= 72 ? 1 : 0.75})`,
              opacity: progress >= 72 ? 1 : 0.35,
            }}
          >
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.7)]">
              <MapPin className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Brand & Kinetic Progress Counter */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 -mt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
            Buggy<span className="text-[#10B981]">Ride</span>
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            HALDWANI
          </span>
        </div>

        <div className="flex items-center gap-3 mt-1">
          <span className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {progress}%
          </span>
          <div
            className="w-44 h-1.5 rounded-full bg-white/10 overflow-hidden"
            role="progressbar"
            aria-label="Loading BuggyRide"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs font-mono text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{telemetryMessages[phase]}</span>
        </div>
      </div>
    </div>
  );
};
