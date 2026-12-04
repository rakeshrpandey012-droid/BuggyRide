import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Car, Clock, MapPin, Navigation, QrCode, Sparkles } from 'lucide-react';
import { useBuggyRide } from '../../context/BuggyRideContext';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection: React.FC = () => {
  const { setActiveTab, activeGatePass, language } = useBuggyRide();
  const isHi = language === 'hi';
  const sectionRef = useRef<HTMLElement | null>(null);
  const buggyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current || !buggyRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.to(buggyRef.current, {
        x: '82vw',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero-section relative overflow-hidden rounded-3xl bg-[#0A0F1E] text-white border border-emerald-500/20 shadow-[0_25px_70px_rgba(0,0,0,0.55)] p-6 sm:p-10 lg:p-14 min-h-[620px] flex flex-col justify-between"
    >
      {/* Animated Moving Dot-Grid & Ambient Radial Lighting */}
      <div className="absolute inset-0 bg-hero-dot-grid pointer-events-none" />
      <div className="absolute -top-28 -right-28 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -left-28 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10 my-auto">
        {/* Left: Editorial Hero Headline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Amrapali University &bull; Haldwani</span>
          </div>

          <div className="space-y-1">
            <p className="hero-stagger text-2xl sm:text-3xl font-bold tracking-tight text-white/90" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              🛺 Buggy Wala
            </p>
            <h1 className="hero-stagger text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <span className="text-[#10B981] block">
                {isHi ? 'सीट खाली है,' : 'Seat Khali Hai,'}
              </span>
              <span className="text-white block">
                {isHi ? 'साथ चलो!' : 'Saath Chalo!'}
              </span>
            </h1>
          </div>

          <p className="hero-stagger text-sm sm:text-base text-gray-300 max-w-xl leading-relaxed">
            {isHi
              ? 'अम्रपाली यूनिवर्सिटी का सबसे स्मार्ट कैंपस राइडिंग, स्पेयर-हेलमेट कारपूल और 15-मिनट गेट पास नेटवर्क।'
              : "Amrapali University's smartest way to ride — live e-buggy tracking, spare-helmet carpools & 15-minute QR gate passes."}
          </p>

          {/* Shimmer CTA Buttons */}
          <div className="hero-stagger flex flex-wrap gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('find-rides')}
              className="btn-shimmer px-7 py-3.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm flex items-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Car className="w-4 h-4" />
              <span>🛺 {isHi ? 'सीट बुक करें' : 'Book a Seat'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('gate-pass')}
              className="btn-shimmer px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm flex items-center gap-2 backdrop-blur-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>🎫 {isHi ? 'गेट पास लें' : 'Get Gate Pass'}</span>
            </button>
          </div>
        </div>

        {/* Right: 3D Tilted Floating Device Stage */}
        <div className="lg:col-span-5 flex items-center justify-center relative" style={{ perspective: '1200px' }}>
          {/* Floating Live 15-Min Gate Pass Mini-Card */}
          <button
            type="button"
            onClick={() => setActiveTab('gate-pass')}
            className="hidden sm:flex flex-col gap-1 w-48 p-3 rounded-2xl bg-[#111827]/90 backdrop-blur-xl border border-emerald-400/35 shadow-[0_16px_40px_rgba(16,185,129,0.3)] absolute -left-2 top-2 z-20 text-left hover:scale-105 transition-transform cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-amber-300">
              <span>{activeGatePass?.id || 'GP-8492'}</span>
              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="font-mono font-extrabold text-lg text-white">14:52 <span className="text-[10px] text-emerald-400">ACTIVE</span></div>
            <div className="text-[10px] text-gray-300">Gate 1 &bull; 120m Fence ✓</div>
          </button>

          <div
            style={{ transform: 'rotateY(-12deg) rotateX(5deg)', transformStyle: 'preserve-3d' }}
            className="w-[270px] sm:w-[295px] rounded-[28px] bg-[#111827] p-3.5 border border-white/20 shadow-[0_25px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(16,185,129,0.2)]"
          >
            <div className="flex items-center justify-between px-2 pb-2 text-[10px] font-mono text-gray-400">
              <span>LIVE HALDWANI</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">GPS ON</span>
            </div>

            <div className="relative h-36 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden p-3 flex flex-col justify-between">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 260 140" fill="none">
                <path d="M25 110 Q 105 95, 145 65 T 235 28" stroke="#10B981" strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="25" cy="110" r="5" fill="#10B981" />
                <circle cx="235" cy="28" r="5" fill="#F59E0B" />
                <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5">
                  <animateMotion dur="3.6s" repeatCount="indefinite" path="M25 110 Q 105 95, 145 65 T 235 28" />
                </circle>
              </svg>
              <span className="relative z-10 self-start px-2 py-0.5 rounded bg-[#090D16]/85 text-[10px] font-semibold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" /> Amrapali Gate 1
              </span>
              <span className="relative z-10 self-end px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] flex items-center gap-1">
                <Navigation className="w-2.5 h-2.5" /> Kathgodam
              </span>
            </div>

            <div className="mt-2.5 space-y-1.5">
              {[
                { stop: 'Lamachaur • 5m', fare: '₹30' },
                { stop: 'Kusumkhera • 9m', fare: '₹40' },
                { stop: 'Kathgodam • 18m', fare: '₹60' },
              ].map((item) => (
                <div
                  key={item.stop}
                  onClick={() => setActiveTab('find-rides')}
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-white/5 hover:bg-emerald-500/15 border border-white/10 transition-colors cursor-pointer text-[11px]"
                >
                  <span className="font-semibold text-gray-200">{item.stop}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                    {item.fare}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Road Stripe + GSAP Scroll-Driven Buggy + Scroll Indicator */}
      <div className="relative pt-8 mt-4 border-t border-dashed border-emerald-500/30 flex items-center justify-between">
        <div
          ref={buggyRef}
          aria-hidden="true"
          className="hero-buggy absolute -top-5 left-2 text-2xl sm:text-3xl select-none drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]"
        >
          🛺
        </div>
        <span className="text-[11px] font-mono text-gray-400">Kaladhungi Road Corridor &rarr; Amrapali Gate 1</span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 animate-bounce">
          <span>Scroll to explore</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </span>
      </div>
    </section>
  );
};
