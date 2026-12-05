import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Clock, MapPin, Navigation, QrCode, Sparkles } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { QuickRideSearchCard } from './QuickRideSearchCard';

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
        y: 32,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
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
      className="hero-section story-panel relative flex min-h-[620px] flex-col justify-between overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-[#0A0F1E] p-6 text-white shadow-[0_25px_70px_rgba(0,0,0,0.55)] sm:p-10 lg:p-14"
    >
      <div className="bg-hero-dot-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />

      <div className="relative z-10 my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>00 — THE MORNING COMMUTE</span>
          </div>

          <div className="space-y-1">
            <h1
              className="hero-stagger text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              <span className="block text-white">Going the same way?</span>
              <span className="block text-white">
                Share the <span className="text-[#E11D48]">ride.</span>
              </span>
            </h1>
            <p className="hero-stagger pt-1 font-display text-lg font-bold text-emerald-300 sm:text-xl">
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
            <button
              type="button"
              onClick={() => setActiveTab('gate-pass')}
              className="btn-shimmer flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/15 active:scale-95"
            >
              <Clock className="h-4 w-4 text-amber-400" />
              <span>{isHi ? 'गेट पास लें' : 'Get Gate Pass'}</span>
            </button>
          </div>
        </div>

        <div
          className="relative flex items-center justify-center lg:col-span-5"
          style={{ perspective: '1200px' }}
        >
          <button
            ref={passCardRef}
            type="button"
            onClick={() => setActiveTab('gate-pass')}
            className="story-float-card absolute -left-2 top-2 z-20 hidden w-48 cursor-pointer flex-col gap-1 rounded-2xl border border-emerald-400/35 bg-[#111827]/90 p-3 text-left shadow-[0_16px_40px_rgba(16,185,129,0.3)] backdrop-blur-xl transition-transform hover:scale-105 sm:flex"
          >
            <div className="flex items-center justify-between font-mono text-[10px] font-bold text-amber-300">
              <span>{activeGatePass?.id || 'GP-8492'}</span>
              <QrCode className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="font-mono text-lg font-extrabold text-white">
              14:52 <span className="text-[10px] text-emerald-400">ACTIVE</span>
            </div>
            <div className="text-[10px] text-gray-300">Gate 1 &bull; 120m Fence ✓</div>
          </button>

          <div
            ref={deviceRef}
            style={{
              transform: 'rotateY(-12deg) rotateX(5deg)',
              transformStyle: 'preserve-3d',
            }}
            className="w-[270px] rounded-[28px] border border-white/20 bg-[#111827] p-3.5 shadow-[0_25px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(16,185,129,0.2)] sm:w-[295px]"
          >
            <div className="flex items-center justify-between px-2 pb-2 font-mono text-[10px] text-gray-400">
              <span>LIVE HALDWANI</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
                GPS ON
              </span>
            </div>

            <div className="relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-3">
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 260 140"
                fill="none"
              >
                <path
                  d="M25 110 Q 105 95, 145 65 T 235 28"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <circle cx="25" cy="110" r="5" fill="#10B981" />
                <circle cx="235" cy="28" r="5" fill="#F59E0B" />
                <circle r="4.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5">
                  <animateMotion
                    dur="3.6s"
                    repeatCount="indefinite"
                    path="M25 110 Q 105 95, 145 65 T 235 28"
                  />
                </circle>
              </svg>
              <span className="relative z-10 flex items-center gap-1 self-start rounded bg-[#090D16]/85 px-2 py-0.5 text-[10px] font-semibold">
                <MapPin className="h-3 w-3 text-emerald-400" /> Amrapali Gate 1
              </span>
              <span className="relative z-10 flex items-center gap-1 self-end rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                <Navigation className="h-2.5 w-2.5" /> Kathgodam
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
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] transition-colors hover:bg-emerald-500/15"
                >
                  <span className="font-semibold text-gray-200">{item.stop}</span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono font-bold text-emerald-400">
                    {item.fare}
                  </span>
                </div>
              ))}
            </div>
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