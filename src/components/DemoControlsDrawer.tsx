import React, { useEffect, useMemo, useState } from 'react';
import { useBuggyRide } from '../context/useBuggyRide';
import {
  GraduationCap,
  FastForward,
  CloudRain,
  MapPin,
  RotateCcw,
  X,
  EyeOff,
  Sparkles,
  Cloud,
  HardDrive,
} from 'lucide-react';

export function isDemoControlsEnabled(): boolean {
  const envEnabled =
    String(import.meta.env.VITE_ENABLE_DEMO_MODE ?? '').toLowerCase() === 'true';

  if (typeof window === 'undefined') {
    return envEnabled;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const queryFlag = params.get('demo')?.toLowerCase();
    if (queryFlag === 'true' || queryFlag === '1') {
      return true;
    }
    if (queryFlag === 'false' || queryFlag === '0') {
      return false;
    }
  } catch {
    // Ignore malformed query string
  }

  return envEnabled;
}

export const DemoControlsDrawer: React.FC = () => {
  const enabled = useMemo(() => isDemoControlsEnabled(), []);
  const [isOpen, setIsOpen] = useState(false);
  const [hiddenForSession, setHiddenForSession] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const {
    campusCondition,
    setCampusCondition,
    fastForwardGatePassTo10s,
    simulateGateProximityDemo,
    resetAllDemoData,
    isCloudLive,
    activeGatePass,
    setActiveTab,
    addToast,
  } = useBuggyRide();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setConfirmReset(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!enabled || hiddenForSession) {
    return null;
  }

  const closeDrawer = () => {
    setIsOpen(false);
    setConfirmReset(false);
  };

  return (
    <div className="fixed bottom-20 right-3 z-40 xl:bottom-4 xl:right-4">
      {/* Floating Pill Trigger */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => {
            if (prev) setConfirmReset(false);
            return !prev;
          });
        }}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="flex cursor-pointer items-center gap-2 rounded-full border border-emerald-500/40 bg-[#0B1120]/95 px-3.5 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-xl transition-all hover:scale-105 hover:border-emerald-400 active:scale-95"
        title="Viva / Evaluator Demo Controls"
      >
        <span
          className={`h-2 w-2 rounded-full ${
            isCloudLive ? 'animate-ping bg-emerald-400' : 'bg-amber-400'
          }`}
        />
        <GraduationCap className="h-4 w-4 text-emerald-400" />
        <span>Demo Controls</span>
        <span
          className={`ml-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
            isCloudLive
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-400/30 bg-amber-500/15 text-amber-200'
          }`}
        >
          {isCloudLive ? <Cloud className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
          {isCloudLive ? 'Cloud Live' : 'Local Mode'}
        </span>
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Evaluator Demo Shortcuts"
          className="absolute bottom-12 right-0 w-[calc(100vw-1.5rem)] max-w-80 space-y-3.5 rounded-[1.75rem] border border-slate-200/80 bg-white/95 p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-2 duration-150 dark:border-white/10 dark:bg-[#0B1120]/95"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Evaluator Demo Shortcuts</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  setHiddenForSession(true);
                }}
                aria-label="Hide demo controls for this session"
                title="Hide for this session"
                className="cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <EyeOff className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close demo controls"
                className="cursor-pointer rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Trigger institutional edge cases instantly during live presentation without waiting 15 minutes:
          </p>

          <div className="space-y-2 text-xs">
            {/* 1. Fast Forward Gate Pass */}
            <button
              type="button"
              onClick={() => {
                if (!activeGatePass) {
                  setActiveTab('gate-pass');
                  addToast(
                    'Navigated to Gate Pass. Create pass first to test countdown fast-forward.',
                    'info'
                  );
                } else {
                  fastForwardGatePassTo10s();
                  setActiveTab('gate-pass');
                }
                closeDrawer();
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-left font-bold text-amber-900 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
            >
              <span className="flex items-center gap-2">
                <FastForward className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Fast-Forward Pass to 00:10</span>
              </span>
              <span className="rounded-lg bg-amber-500/20 px-2 py-0.5 font-mono text-[10px]">
                Overdue
              </span>
            </button>

            {/* 2. Toggle Rain Mode */}
            <button
              type="button"
              onClick={() => {
                const nextMode = campusCondition === 'rain' ? 'clear' : 'rain';
                setCampusCondition(nextMode);
                addToast(
                  nextMode === 'rain'
                    ? 'Monsoon Rain Mode activated! E-buggies and covered cars reprioritized.'
                    : 'Clear campus weather restored.',
                  'info'
                );
                closeDrawer();
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-sky-500/30 bg-sky-500/10 p-2.5 text-left font-bold text-sky-900 transition-colors hover:bg-sky-500/20 dark:text-sky-200"
            >
              <span className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 shrink-0 text-sky-500" />
                <span>Toggle Monsoon Rain Alert</span>
              </span>
              <span className="rounded-lg bg-sky-500/20 px-2 py-0.5 font-mono text-[10px]">
                {campusCondition === 'rain' ? 'Active' : 'Off'}
              </span>
            </button>

            {/* 3. Simulate Proximity */}
            <button
              type="button"
              onClick={() => {
                simulateGateProximityDemo();
                setActiveTab('gate-pass');
                closeDrawer();
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-left font-bold text-emerald-900 transition-colors hover:bg-emerald-500/20 dark:text-emerald-200"
            >
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Simulate At Gate 1 (30m)</span>
              </span>
              <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px]">
                Geo-Fence
              </span>
            </button>

            {/* 4. Replay 3D Preloader Intro */}
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('buggyride:replay-intro'));
                closeDrawer();
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-purple-500/30 bg-purple-500/10 p-2.5 text-left font-bold text-purple-900 transition-colors hover:bg-purple-500/20 dark:text-purple-200"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-purple-500" />
                <span>Replay 3D Intro Stage</span>
              </span>
              <span className="rounded-lg bg-purple-500/20 px-2 py-0.5 font-mono text-[10px]">
                Preloader
              </span>
            </button>

            {/* 5. Reset All Data (Two-step confirmation) */}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-slate-200/80 bg-[#FAF7F0] p-2.5 text-left font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 shrink-0 text-slate-500" />
                  <span>Reset All Campus Demo Data</span>
                </span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-2.5">
                <span className="text-[11px] font-bold text-red-700 dark:text-red-300">
                  Reset demo state?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      resetAllDemoData();
                      closeDrawer();
                    }}
                    className="cursor-pointer rounded-xl bg-red-600 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:bg-red-500"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-xl bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};