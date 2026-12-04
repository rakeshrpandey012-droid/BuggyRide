import React, { useEffect, useRef, useState } from 'react';

interface BuggyPreloaderProps {
  onComplete: () => void;
}

const PRELOAD_IMAGES = [
  '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
  '/photos/b08c19ba0c7eaebde91264f981f4d4a2.webp',
  '/photos/cartoon-alley-3d-animation-style-kids_720722-6795.webp',
  '/photos/serene-landscape-featuring-open-gates-sunset-with-mountains-river_1294240-32057.webp',
  '/photos/a4da87381a8e722b1e410a771ca2be27.webp',
  '/photos/couple-riding-the-scooter-illustration-svg-download-png-5126510.webp',
  '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
  '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
];

const AMBIENT_DOTS = [
  { left: '12%', top: '22%', delay: '0s', size: 'h-2 w-2 bg-emerald-400/50' },
  { left: '84%', top: '18%', delay: '0.4s', size: 'h-2.5 w-2.5 bg-amber-400/50' },
  { left: '22%', top: '76%', delay: '0.8s', size: 'h-1.5 w-1.5 bg-sky-400/50' },
  { left: '78%', top: '72%', delay: '1.1s', size: 'h-2 w-2 bg-emerald-400/45' },
  { left: '52%', top: '14%', delay: '0.6s', size: 'h-1.5 w-1.5 bg-amber-300/50' },
];

export const BuggyPreloader: React.FC<BuggyPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const completed = useRef(false);
  const completionTimer = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    PRELOAD_IMAGES.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });

    const startedAt = performance.now();
    const duration = 1550;
    let frameId = 0;
    let fallbackId = 0;

    const finish = () => {
      if (completed.current) return;
      completed.current = true;
      setProgress(100);
      setIsExiting(true);
      completionTimer.current = window.setTimeout(() => {
        onCompleteRef.current();
      }, 240);
    };

    const tick = (now: number) => {
      const percent = Math.max(
        0,
        Math.min(100, Math.round(((now - startedAt) / duration) * 100))
      );
      setProgress(percent);
      if (percent < 100) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    frameId = window.requestAnimationFrame(tick);
    fallbackId = window.setTimeout(() => {
      finish();
    }, 2100);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(fallbackId);
      if (completionTimer.current !== null) {
        window.clearTimeout(completionTimer.current);
      }
    };
  }, []);

  const skip = () => {
    if (completed.current) return;
    completed.current = true;
    setProgress(100);
    setIsExiting(true);
    completionTimer.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, 180);
  };

  const statusLabel =
    progress < 35
      ? 'Syncing Amrapali Gate 1...'
      : progress < 72
        ? 'Matching Kaladhungi Road Rides...'
        : progress < 96
          ? 'Calibrating 15-Min QR Fence...'
          : 'Ready to Ride';

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F0] px-5 text-[#17211D] transition-all duration-300 dark:bg-[#090D16] dark:text-white ${
        isExiting
          ? 'pointer-events-none scale-[1.04] opacity-0'
          : 'scale-100 opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="BuggyRide introduction"
    >
      <style>{`
        @keyframes br-car-glide {
          0%, 100% { transform: translateX(-10px) translateY(0px); }
          50% { transform: translateX(14px) translateY(-2.5px); }
        }
        @keyframes br-bike-zip {
          0%, 100% { transform: translateX(10px) translateY(0px); }
          50% { transform: translateX(-12px) translateY(-3px); }
        }
        @keyframes br-wheel-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes br-road-dash {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -48; }
        }
        @keyframes br-pin-bounce {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.08); }
        }
        @keyframes br-float-orb {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(14px, -16px, 0) scale(1.08); }
        }
        @keyframes br-badge-tilt {
          0%, 100% { transform: rotateY(-8deg) rotateX(4deg) translateY(0px); }
          50% { transform: rotateY(8deg) rotateX(-4deg) translateY(-3px); }
        }
        .br-car-anim {
          animation: br-car-glide 2.1s ease-in-out infinite;
          will-change: transform;
        }
        .br-bike-anim {
          animation: br-bike-zip 1.75s ease-in-out infinite;
          will-change: transform;
        }
        .br-wheel-anim {
          transform-box: fill-box;
          transform-origin: center;
          animation: br-wheel-spin 0.8s linear infinite;
        }
        .br-road-anim {
          animation: br-road-dash 0.75s linear infinite;
        }
        .br-pin-anim {
          transform-box: fill-box;
          transform-origin: center;
          animation: br-pin-bounce 1.4s ease-in-out infinite;
        }
        .br-orb-anim {
          animation: br-float-orb 5s ease-in-out infinite;
        }
        .br-badge-3d {
          transform-style: preserve-3d;
          animation: br-badge-tilt 3.2s ease-in-out infinite;
        }
      `}</style>

      {/* Animated Ambient Theme Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="br-orb-anim absolute -left-24 top-10 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/15" />
        <div
          className="br-orb-anim absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl dark:bg-amber-500/15"
          style={{ animationDelay: '1.4s' }}
        />
        {AMBIENT_DOTS.map((dot, i) => (
          <span
            key={i}
            style={{ left: dot.left, top: dot.top, animationDelay: dot.delay }}
            className={`br-orb-anim absolute rounded-full ${dot.size}`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={skip}
        className="absolute right-5 top-5 z-20 cursor-pointer rounded-full border border-slate-300/80 bg-white/85 px-4 py-2 text-[11px] font-bold text-slate-700 shadow-sm backdrop-blur transition hover:scale-105 hover:border-emerald-500 hover:text-emerald-800 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:text-emerald-300 sm:right-8 sm:top-8"
      >
        Skip <span aria-hidden="true" className="ml-1">↗</span>
      </button>

      <div
        className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center"
        style={{ perspective: '1000px' }}
      >
        <div className="br-badge-3d flex h-16 w-28 items-center justify-center rounded-full bg-[#111827] shadow-[0_16px_36px_rgba(15,23,42,.3)] ring-1 ring-emerald-400/30">
          <svg width="64" height="40" viewBox="0 0 64 40" fill="none" aria-hidden="true">
            <path
              d="M10 25h44l-4-9.5a4 4 0 0 0-3.7-2.5H17.7a4 4 0 0 0-3.7 2.5L10 25Z"
              stroke="#F59E0B"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M17 25v4h30v-4M21 16.5h22l2.8 6.5H18.2l2.8-6.5Z"
              stroke="#FBBF24"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path d="M26 13V9.5h12V13" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="30" r="3.4" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="44" cy="30" r="3.4" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
          </svg>
        </div>

        <span className="mt-5 rounded-full border border-emerald-500/25 bg-white/80 px-3.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[.19em] text-emerald-800 shadow-xs backdrop-blur dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300">
          HALDWANI • COST SHARE &amp; CAMPUS GATE PASS
        </span>

        <h1
          className="mt-5 font-display text-4xl font-extrabold leading-[.98] tracking-[-.06em] sm:text-6xl"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          Going the same way?
        </h1>

        <p className="mt-3 font-display text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300 sm:text-2xl">
          सीट खाली है? साथ चलो।
        </p>

        {/* Animated Car + Commuter Bike Stage */}
        <div
          className="mt-7 w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 p-3 shadow-[0_22px_55px_rgba(15,23,42,.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#111827]/95 dark:shadow-[0_24px_60px_rgba(0,0,0,.5)]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 155" className="h-32 w-full sm:h-36" fill="none">
            <defs>
              <linearGradient id="brSkyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.08" />
              </linearGradient>
              <linearGradient id="brRoadGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="50%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#1E293B" />
              </linearGradient>
            </defs>

            <rect width="600" height="155" rx="18" fill="url(#brSkyGrad)" />
            <path
              d="M0 104 Q150 86 300 100 T600 94 L600 155 L0 155 Z"
              fill="#10B981"
              fillOpacity="0.09"
            />

            {/* Gate 1 Archway Marker */}
            <g transform="translate(478, 34)">
              <rect x="0" y="18" width="8" height="68" rx="3" fill="#10B981" />
              <rect x="74" y="18" width="8" height="68" rx="3" fill="#10B981" />
              <rect
                x="-4"
                y="6"
                width="90"
                height="16"
                rx="6"
                fill="#0F172A"
                stroke="#10B981"
                strokeWidth="1.5"
              />
              <text
                x="41"
                y="17"
                textAnchor="middle"
                fill="#ECFDF5"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                GATE 1
              </text>
              <g className="br-pin-anim">
                <path
                  d="M41 42c-6.5 0-11.5 5-11.5 11.2 0 8.6 11.5 19.3 11.5 19.3s11.5-10.7 11.5-19.3C52.5 47 47.5 42 41 42Z"
                  fill="#F59E0B"
                />
                <circle cx="41" cy="53" r="4" fill="#0F172A" />
              </g>
            </g>

            {/* Road Surface & Moving Lane Dashes */}
            <rect x="16" y="102" width="568" height="36" rx="12" fill="url(#brRoadGrad)" />
            <line
              x1="32"
              y1="120"
              x2="568"
              y2="120"
              stroke="#FBBF24"
              strokeWidth="2.5"
              strokeDasharray="14 10"
              className="br-road-anim"
            />

            {/* Animated Carpool Car */}
            <g className="br-car-anim">
              <g transform="translate(86, 74)">
                <ellipse cx="58" cy="48" rx="46" ry="5" fill="#000000" fillOpacity="0.35" />
                <path
                  d="M12 34 L20 18 C22 14 26 12 31 12 L72 12 C77 12 81 14.5 84 19 L101 25 C105 26.5 108 30 108 34.5 L108 41 C108 43 106.5 44.5 104.5 44.5 L14 44.5 C11.8 44.5 10 42.7 10 40.5 L10 37 C10 35.5 10.8 34.5 12 34 Z"
                  fill="#10B981"
                />
                <path d="M26 16 L46 16 L46 25 L21 25 Z" fill="#ECFDF5" fillOpacity="0.9" />
                <path d="M51 16 L71 16 L78 25 L51 25 Z" fill="#ECFDF5" fillOpacity="0.9" />
                <rect x="44" y="28" width="22" height="7" rx="3" fill="#F59E0B" />
                <g className="br-wheel-anim">
                  <circle
                    cx="31"
                    cy="44"
                    r="8.5"
                    fill="#0F172A"
                    stroke="#E2E8F0"
                    strokeWidth="2.5"
                  />
                  <circle cx="31" cy="44" r="3" fill="#10B981" />
                </g>
                <g className="br-wheel-anim">
                  <circle
                    cx="87"
                    cy="44"
                    r="8.5"
                    fill="#0F172A"
                    stroke="#E2E8F0"
                    strokeWidth="2.5"
                  />
                  <circle cx="87" cy="44" r="3" fill="#10B981" />
                </g>
              </g>
            </g>

            {/* Animated Commuter Bike */}
            <g className="br-bike-anim">
              <g transform="translate(275, 81)">
                <ellipse cx="34" cy="41" rx="28" ry="4" fill="#000000" fillOpacity="0.35" />
                <circle cx="24" cy="12" r="5.5" fill="#F59E0B" />
                <path d="M18 11.5 C18 7.5 29.5 7.5 29.5 11.5 Z" fill="#0F172A" />
                <path
                  d="M23 18 L34 25 L45 22"
                  stroke="#F59E0B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15 28 L49 26"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <g className="br-wheel-anim">
                  <circle
                    cx="15"
                    cy="36"
                    r="7.5"
                    fill="#0F172A"
                    stroke="#F59E0B"
                    strokeWidth="2.2"
                  />
                  <circle cx="15" cy="36" r="2.2" fill="#F59E0B" />
                </g>
                <g className="br-wheel-anim">
                  <circle
                    cx="51"
                    cy="36"
                    r="7.5"
                    fill="#0F172A"
                    stroke="#F59E0B"
                    strokeWidth="2.2"
                  />
                  <circle cx="51" cy="36" r="2.2" fill="#F59E0B" />
                </g>
              </g>
            </g>
          </svg>

          <div className="mt-1 flex items-center justify-between px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-[.14em] text-slate-500 dark:text-slate-400">
            <span>KALADHUNGI ROAD</span>
            <span className="text-emerald-700 dark:text-emerald-300">{statusLabel}</span>
            <span>GATE 1 · HALDWANI</span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-8 z-10 mx-auto max-w-2xl sm:bottom-10">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[.15em] text-slate-500 dark:text-slate-400">
          <span>Ready</span>
          <span>{progress}%</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-slate-300/80 dark:bg-white/10"
          role="progressbar"
          aria-label="Loading BuggyRide"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-amber-400 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};