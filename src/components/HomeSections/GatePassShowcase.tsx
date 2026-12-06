import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode } from 'lucide-react';
import { Tilt3DCard } from '../Tilt3DCard';
import { useBuggyRide } from '../../context/useBuggyRide';

gsap.registerPlugin(ScrollTrigger);

export const GatePassShowcase: React.FC = () => {
  const { setActiveTab, activeGatePass } = useBuggyRide();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof window === 'undefined' || window.innerWidth < 768) return;
    if (!sectionRef.current || !cardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { rotateY: 90, opacity: 0 },
        {
          rotateY: 0,
          opacity: 1,
          duration: 1.0,
          ease: 'back.out(1.2)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="pass-section rounded-3xl p-6 sm:p-10 bg-[#0A0F1E] text-white border border-amber-500/25 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        <div className="lg:col-span-6 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-mono font-bold">
            🎫 15-MINUTE BOARDING PASS
          </span>
          <h2
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Forgot your helmet on your bike? Step out in{' '}
            <span className="font-editorial-serif font-medium italic text-amber-300">
              15 minutes.
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            Generate a geo-fenced optical QR pass verified at Amrapali Gate 1. Live circular countdown shifts Emerald &rarr; Amber &rarr; Red, synced with Guard Portal.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('gate-pass')}
            className="btn-shimmer px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-amber-500/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>🎫 Generate My Gate Pass</span>
          </button>
        </div>

        <div className="lg:col-span-6 flex justify-center" style={{ perspective: '1200px' }}>
          <div ref={cardRef} className="w-full max-w-sm">
            <Tilt3DCard
              onClick={() => setActiveTab('gate-pass')}
              className="rounded-3xl bg-white text-[#0F172A] p-6 shadow-2xl border-2 border-amber-400/40 relative overflow-hidden cursor-pointer space-y-4"
            >
              <div
                aria-hidden="true"
                className="holographic-strip pointer-events-none -mx-6 -mt-6 mb-2 h-2 w-[calc(100%+3rem)]"
              />
              <div className="flex items-center justify-between border-b border-dashed border-gray-300 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-700 block">
                    AMRAPALI UNIVERSITY
                  </span>
                  <span className="font-display font-extrabold text-sm">QUICK EXIT PASS</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-mono font-bold text-xs">
                  {activeGatePass?.id || 'GP-8492'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="relative p-2.5 rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden">
                  <QRCodeSVG
                    value={`BUGGYRIDE-PASS-${activeGatePass?.id || 'DEMO-2026'}`}
                    size={104}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                  />
                  <div className="scan-line absolute inset-x-1 h-0.5 bg-emerald-500 shadow-[0_0_8px_#10B981] pointer-events-none" />
                </div>

                <div className="text-right space-y-1">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">WINDOW</span>
                  <span className="tabular-telemetry font-extrabold text-3xl text-emerald-600 block">15:00</span>
                  <span className="text-[11px] font-mono text-gray-600 block">UK-04-AB-4412</span>
                </div>
              </div>

              <div className="pt-3 border-t border-dashed border-gray-300 flex items-center justify-between text-[10px] font-mono text-gray-500">
                <span>Valid for single exit • Gate 1</span>
                <span className="text-emerald-600 font-bold">120m Geo-Fence ✓</span>
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
};
