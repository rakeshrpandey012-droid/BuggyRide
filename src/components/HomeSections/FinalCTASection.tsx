import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Navigation, QrCode, Sparkles } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { PlayfulButton } from '../PlayfulButton';

export const FinalCTASection: React.FC = () => {
  const { setActiveTab } = useBuggyRide();
  const prefersReduced = useReducedMotion();

  return (
    <section className="cta-section relative overflow-hidden rounded-3xl border border-emerald-500/25 border-t-white/15 bg-[#0A0F1E] p-8 text-center text-white shadow-2xl sm:p-14">
      <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[250px] w-[500px] -translate-x-1/2 bg-emerald-500/20 blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-2xl space-y-6">
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.28)]"
        >
          <Sparkles className="h-8 w-8" />
        </motion.div>

        <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
          Chalo Shuru Karte Hain
        </h2>
        <p className="text-sm text-gray-300 sm:text-base">
          Join 2,800+ students already riding smarter at Amrapali University, Haldwani.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <PlayfulButton
            variant="emerald"
            size="lg"
            confettiOnClick
            onClick={() => setActiveTab('find-rides')}
          >
            <Navigation className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-12" />
            <span>Book My First Ride</span>
          </PlayfulButton>

          <PlayfulButton
            variant="glass"
            size="lg"
            confettiOnClick
            onClick={() => setActiveTab('gate-pass')}
          >
            <QrCode className="h-4 w-4 text-amber-300 transition-transform duration-300 group-hover:scale-110" />
            <span>Generate Gate Pass</span>
          </PlayfulButton>
        </div>
      </div>
    </section>
  );
};
