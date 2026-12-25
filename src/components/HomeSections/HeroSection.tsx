import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Clock, Compass, Navigation, QrCode, Sparkles } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { ThreeDBuggyStage } from '../ThreeDBuggyStage';
import { QuickRideSearchCard } from './QuickRideSearchCard';
import { PlayfulButton } from '../PlayfulButton';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection: React.FC = () => {
  const { setActiveTab, activeGatePass, language } = useBuggyRide();
  const isHi = language === 'hi';
  const sectionRef = useRef<HTMLElement | null>(null);
  const buggyRef = useRef<HTMLDivElement | null>(null);
  const passCardRef = useRef<HTMLButtonElement | null>(null);
  const deviceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current || !buggyRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.to(buggyRef.current, {
        x: '82vw',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1,
        },
      });

      if (passCardRef.current) {
        gsap.to(passCardRef.current, {
          y: -14,
          rotation: -1.5,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.4,
          },
        });
      }

      if (deviceRef.current) {
        gsap.to(deviceRef.current, {
          y: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero-section story-panel relative mt-2 flex min-h-[640px] flex-col justify-between overflow-hidden rounded-[2rem] border border-emerald-500/20 border-t-white/15 bg-[#090D16] p-6 pt-8 text-white shadow-[0_25px_70px_rgba(0,0,0,0.65)] sm:p-10 sm:pt-11 lg:p-14"
    >
      <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-75" />
      {/* Bounded volumetric emerald studio spotlight behind the 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[8%] top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-emerald-500/18 blur-[90px]"
      />
      {/* MotionSites Z-Depth Background Watermark */}
      <div
        aria-hidden="true"
        className="stage-watermark pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(4.5rem,14vw,11rem)] font-bold uppercase text-white/[0.035]"
      >
        AMRAPALI · 01
      </div>

      <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="hero-stagger flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span className="tabular-telemetry text-[11px] tracking-[0.12em]">00 — THE MORNING COMMUTE</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span className="tabular-telemetry text-[10px] font-semibold tracking-[0.12em] text-emerald-200">
                3 BUGGIES LIVE · ETA 2M 14S
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="hero-stagger font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
              <span className="block text-white">Going the same way?</span>
              <span className="block text-white">
                Share the{' '}
                <span className="font-editorial-serif font-medium italic text-emerald-300">
                  ride.
                </span>
              </span>
            </h1>
            <p className="hero-stagger pt-1.5 font-display text-lg font-bold text-emerald-300 sm:text-xl">
              सीट खाली है? साथ चलो।
            </p>
          </div>

          <p className="hero-stagger max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
            {isHi
              ? 'अम्रपाली यूनिवर्सिटी का सबसे स्मार्ट कैंपस राइडिंग, स्पेयर-हेलमेट कारपूल और 15-मिनट गेट पास नेटवर्क।'
              : "Amrapali University's smartest way to ride — live e-buggy tracking, spare-helmet carpools & 15-minute QR gate passes."}
          </p>

          <div className="hero-stagger">
            <QuickRideSearchCard />
          </div>

          <div className="hero-stagger flex flex-wrap gap-3.5 pt-1">
            <PlayfulButton
              variant="emerald"
              size="lg"
              onClick={() => setActiveTab('find-rides')}
            >
              <Compass className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              <span>{isHi ? 'राइड खोजें' : 'Explore Live Rides'}</span>
            </PlayfulButton>
            <PlayfulButton
              variant="glass"
              size="lg"
              onClick={() => setActiveTab('gate-pass')}
            >
              <Clock className="h-4 w-4 text-amber-400 transition-transform duration-300 group-hover:-rotate-12" />
              <span>{isHi ? 'गेट पास लें' : 'Get 15-Min Gate Pass'}</span>
            </PlayfulButton>
          </div>
        </div>

        <div
          className="relative flex flex-col items-center justify-center lg:col-span-6"
          style={{ perspective: '1200px' }}
        >
          <button
            ref={passCardRef}
            type="button"
            onClick={() => setActiveTab('gate-pass')}
            className="story-float-card absolute left-0 top-2 z-30 hidden w-48 cursor-pointer flex-col gap-1 rounded-2xl border border-emerald-400/35 border-t-white/20 bg-[#111827]/90 p-3 text-left shadow-[0_16px_40px_rgba(16,185,129,0.28)] backdrop-blur-xl transition-transform active:scale-95 sm:flex"
          >
            <div className="flex items-center justify-between tabular-telemetry text-[10px] font-bold text-amber-300">
              <span>{activeGatePass?.id || 'GP-8492'}</span>
              <QrCode className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="tabular-telemetry text-lg font-extrabold text-white">
              14:52 <span className="text-[10px] text-emerald-400">ACTIVE</span>
            </div>
            <div className="text-[10px] text-gray-300">Gate 1 &bull; 120m Fence ✓</div>
          </button>

          {/* Zero-Seam Interactive 3D E-Shuttle Showroom */}
          <div className="w-full max-w-[480px]">
            <ThreeDBuggyStage variant="hero" showHotspots />
          </div>

          {/* Floating Live Corridor Telemetry Strip */}
          <div
            ref={deviceRef}
            className="mt-3 grid w-full max-w-[440px] grid-cols-3 gap-2 rounded-2xl border border-white/10 border-t-white/15 bg-[#111827]/80 p-2.5 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
          >
            {[
              { stop: 'Lamachaur', eta: '5m', fare: '₹30' },
              { stop: 'Kusumkhera', eta: '9m', fare: '₹40' },
              { stop: 'Kathgodam', eta: '18m', fare: '₹60' },
            ].map((item) => (
              <button
                key={item.stop}
                type="button"
                onClick={() => setActiveTab('find-rides')}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-white/5 bg-white/[0.04] px-2.5 py-2 text-left transition-colors hover:border-emerald-400/30 hover:bg-emerald-500/15"
              >
                <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-200">
                  <Navigation className="h-2.5 w-2.5 text-emerald-400" />
                  {item.stop}
                </span>
                <div className="mt-1 flex w-full items-center justify-between tabular-telemetry text-[10px]">
                  <span className="text-gray-400">{item.eta}</span>
                  <span className="font-bold text-emerald-400">{item.fare}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between border-t border-dashed border-emerald-500/30 pt-8">
        <div
          ref={buggyRef}
          aria-hidden="true"
          className="hero-buggy absolute -top-5 left-2 select-none text-2xl drop-shadow-[0_0_12px_rgba(16,185,129,0.8)] sm:text-3xl"
        >
          🛺
        </div>
        <span className="font-mono text-[11px] text-gray-400">
          Kaladhungi Road Corridor &rarr; Amrapali Gate 1
        </span>
        <span className="inline-flex animate-bounce items-center gap-1.5 font-mono text-[11px] text-emerald-400">
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </span>
      </div>
    </section>
  );
};