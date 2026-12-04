import React from 'react';
import confetti from 'canvas-confetti';
import { useBuggyRide } from '../../context/BuggyRideContext';

export const FinalCTASection: React.FC = () => {
  const { setActiveTab } = useBuggyRide();

  const triggerConfettiAndGo = (tab: string) => {
    confetti({
      particleCount: 130,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#10B981', '#6366F1', '#F59E0B', '#ffffff'],
    });
    setActiveTab(tab);
  };

  return (
    <section className="cta-section relative overflow-hidden rounded-3xl bg-[#0A0F1E] text-white border border-emerald-500/25 p-8 sm:p-14 text-center shadow-2xl">
      <div className="absolute inset-0 bg-hero-dot-grid opacity-40 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-emerald-500/20 blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto space-y-6">
        <div className="text-5xl sm:text-6xl animate-scooter-float inline-block">🛺</div>
        <h2
          className="font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Chalo Shuru Karte Hain
        </h2>
        <p className="text-sm sm:text-base text-gray-300">
          Join 2,800+ students already riding smarter at Amrapali University, Haldwani.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <button
            type="button"
            onClick={() => triggerConfettiAndGo('find-rides')}
            className="btn-shimmer px-7 py-3.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm shadow-[0_0_35px_rgba(16,185,129,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            🛺 Book My First Ride
          </button>
          <button
            type="button"
            onClick={() => triggerConfettiAndGo('gate-pass')}
            className="px-7 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white font-bold text-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            🎫 Generate Gate Pass
          </button>
        </div>
      </div>
    </section>
  );
};
