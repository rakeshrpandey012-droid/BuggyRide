import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useBuggyRide } from '../../context/BuggyRideContext';

export const LiveTrackerShowcase: React.FC = () => {
  const { setActiveTab } = useBuggyRide();
  const [etaSec, setEtaSec] = useState(204); // 03:24

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEtaSec((prev) => (prev > 0 ? prev - 1 : 204));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = Math.floor(etaSec / 60).toString().padStart(2, '0');
  const secs = (etaSec % 60).toString().padStart(2, '0');

  const stops = [
    { name: 'Main Gate', x: 45, y: 190 },
    { name: 'Hostel Block', x: 145, y: 105 },
    { name: 'Library', x: 245, y: 140 },
    { name: 'Canteen', x: 345, y: 115 },
    { name: 'Parking', x: 435, y: 90 },
  ];

  return (
    <section className="rounded-3xl p-6 sm:p-10 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 shadow-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Info & Animated Feature List */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span>LIVE</span>
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-white leading-tight">
            Track Your Buggy in Real Time
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Know exactly when the campus e-buggy leaves Main Gate, arrives at your block, and how many seats remain.
          </p>

          <ul className="space-y-2.5 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200">
            {[
              'Live ETA countdown',
              'Seat availability display',
              'Route visualization',
              'Arrival notification',
            ].map((item, idx) => (
              <li
                key={item}
                className="stagger-item flex items-center gap-2.5"
                style={{ '--stagger': idx } as React.CSSProperties}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setActiveTab('live-tracker')}
            className="btn-shimmer px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-emerald-600/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <span>🛺 Track Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Animated SVG Campus Map */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl bg-[#0A0F1E] border border-emerald-500/25 p-4 shadow-[inset_0_0_60px_rgba(16,185,129,0.08)] relative overflow-hidden">
            <svg viewBox="0 0 480 230" className="w-full h-56 sm:h-64">
              {/* Campus Road Network */}
              <path
                d="M 45,190 Q 145,85 245,140 T 435,90"
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M 45,190 Q 145,85 245,140 T 435,90"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />

              {/* Stop Dots */}
              {stops.map((s) => (
                <g key={s.name}>
                  <circle cx={s.x} cy={s.y} r="7" fill="#10B981" opacity="0.25" />
                  <circle cx={s.x} cy={s.y} r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text
                    x={s.x}
                    y={s.y + 18}
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {s.name}
                  </text>
                </g>
              ))}

              {/* Animated Buggy Following Offset Path */}
              <g className="buggy-offset-runner">
                <circle r="18" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.45" />
                <circle r="13" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
                <text x="0" y="5" textAnchor="middle" fontSize="14">
                  🛺
                </text>
              </g>
            </svg>
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs">
            <span className="font-semibold text-gray-700 dark:text-gray-200">
              Arriving at Hostel Block in:
            </span>
            <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
              {mins}:{secs}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
