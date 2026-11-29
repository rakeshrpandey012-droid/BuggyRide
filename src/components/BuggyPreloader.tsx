import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    'Loading Haldwani Corridors...',
    'Gate 1 Boom Barrier Unlocked ✓',
  ];

  useEffect(() => {
    const start = Date.now();
    const duration = 1750; // 1.75s fast studio-grade intro

    const frame = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      if (pct >= 75) setPhase(2);
      else if (pct >= 38) setPhase(1);

      if (pct < 100) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          setIsExiting(true);
          setTimeout(onComplete, 420);
        }, 180);
      }
    };

    const rafId = requestAnimationFrame(frame);

    // Strict fallback timeout (1800ms) so preloader never traps the screen
    const hardFallback = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onComplete, 250);
    }, 1800);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(hardFallback);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsExiting(true);
    setTimeout(onComplete, 250);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={isExiting ? { opacity: 0, scale: 1.06, filter: 'blur(6px)' } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#090D16] text-[#F8FAFC] overflow-hidden select-none"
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
              {/* Dashed Center Lane */}
              <div className="absolute top-1/2 -translate-y-1/2 inset-x-4 h-0.5 border-t-2 border-dashed border-emerald-400/60" />
              {/* Glowing Track Progress */}
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500/10 via-emerald-500/25 to-emerald-400/40"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* 3D Animated Buggy / Scooter Gliding Along Track */}
            <motion.div
              className="absolute left-3 flex items-center gap-1"
              style={{
                transform: `translateX(${(progress / 100) * 195}px) translateZ(18px)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Buggy Body */}
              <div className="relative w-12 h-7 rounded-xl bg-emerald-500 border border-emerald-300 shadow-[0_10px_20px_rgba(16,185,129,0.5)] flex items-center justify-center">
                <div className="w-4 h-3 rounded bg-slate-950/80 border border-emerald-200/40" />
                {/* Headlight Beam */}
                <div className="absolute -right-6 top-1/2 -translate-y-1/2 w-6 h-4 bg-gradient-to-r from-amber-300/80 to-transparent blur-[2px] rounded-full" />
              </div>
            </motion.div>

            {/* 3D Amrapali University Gate 1 Boom Barrier */}
            <div
              className="absolute right-8 flex flex-col items-center"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(10px)',
              }}
            >
              {/* Gate Post */}
              <div className="w-4 h-4 rounded-sm bg-slate-800 border border-amber-400/60 shadow-lg" />
              {/* Animated Boom Barrier Arm */}
              <motion.div
                animate={{
                  rotateY: progress >= 65 ? -68 : 0,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                className="origin-left w-16 h-2 rounded-full bg-gradient-to-r from-amber-500 via-red-500 to-amber-400 border border-white/30 shadow-md"
                style={{
                  transform: 'translateZ(14px) translateX(6px)',
                }}
              />
            </div>

            {/* 3D Location Pin Locking Into Place */}
            <motion.div
              initial={{ y: -40, opacity: 0, scale: 0.6 }}
              animate={
                progress >= 72
                  ? { y: 0, opacity: 1, scale: 1 }
                  : { y: -25, opacity: 0.3, scale: 0.8 }
              }
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute right-4 -top-6 flex items-center justify-center"
              style={{ transform: 'translateZ(36px) rotateZ(28deg) rotateX(-52deg)' }}
            >
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.7)]">
                <MapPin className="w-5 h-5 text-emerald-400" />
              </div>
            </motion.div>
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

          {/* Kinetic Counter */}
          <div className="flex items-center gap-3 mt-1">
            <span className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {progress}%
            </span>
            <div className="w-44 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Live Telemetry Status */}
          <div className="mt-3 flex items-center gap-2 text-xs font-mono text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{telemetryMessages[phase]}</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
