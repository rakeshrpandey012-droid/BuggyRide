import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Camera,
  Compass,
  MapPin,
  MapPinned,
  Radio,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';
import { CommuteSceneCards } from '../CommuteSceneCards';
import { FannedCardDeck } from '../FannedCardDeck';
import { HaldwaniCampusMap } from '../HaldwaniCampusMap';
import { AnimatedVehicleFleet } from '../AnimatedVehicleFleet';

gsap.registerPlugin(ScrollTrigger);

interface RoadSceneStory {
  id: string;
  frame: string;
  title: string;
  subtitle: string;
  corridor: string;
  timeStamp: string;
  accentGradient: string;
  badgeText: string;
  image: string;
  fallbackImage: string;
}

const sixRoadScenes: RoadSceneStory[] = [
  {
    id: 'scene-1',
    frame: '01',
    title: '08:00 AM Gate 1 Rollout',
    subtitle: 'Students sync pickup pins right outside the main campus arch before first lecture.',
    corridor: 'Amrapali Gate 1',
    timeStamp: '08:00 IST',
    accentGradient: 'from-emerald-950 via-slate-900 to-emerald-900/80',
    badgeText: '120m Geo-Fence Ready',
    image: '/photos/serene-landscape-featuring-open-gates-sunset-with-mountains-river_1294240-32057.webp',
    fallbackImage: '/photos/stylized-gate-opens-serene-landscape-sunset_1294240-57777.webp',
  },
  {
    id: 'scene-2',
    frame: '02',
    title: 'Kaladhungi Road Flow',
    subtitle: 'Two-wheelers and cars split fuel costs smoothly along the busy morning artery.',
    corridor: 'Kaladhungi Road',
    timeStamp: '08:18 IST',
    accentGradient: 'from-slate-900 via-teal-950 to-slate-950',
    badgeText: 'Shared Fuel Split',
    image: '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
    fallbackImage: '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
  },
  {
    id: 'scene-3',
    frame: '03',
    title: 'Spare Helmet Check',
    subtitle: 'Riders carry verified extra helmets so pillion matches stay safe and compliant.',
    corridor: 'Lamachaur Turn',
    timeStamp: '08:32 IST',
    accentGradient: 'from-amber-950/90 via-stone-900 to-slate-950',
    badgeText: 'Helmet Verified',
    image: '/photos/couple-riding-the-scooter-illustration-svg-download-png-5126510.webp',
    fallbackImage: '/photos/young-couple-on-scooter-in-rome-illustration-svg-download-png-8036338.webp',
  },
  {
    id: 'scene-4',
    frame: '04',
    title: 'Covered E-Buggy & Carpool',
    subtitle: 'Shelter from sudden hill showers and peak sun with real-time seat availability.',
    corridor: 'Kusumkhera Link',
    timeStamp: '11:45 IST',
    accentGradient: 'from-cyan-950 via-slate-900 to-indigo-950',
    badgeText: 'All-Weather Seats',
    image: '/photos/a4da87381a8e722b1e410a771ca2be27.webp',
    fallbackImage: '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
  },
  {
    id: 'scene-5',
    frame: '05',
    title: 'Kathgodam & Tikonia Run',
    subtitle: 'Fast group rides toward railway and market junctions with 4-digit OTP boarding.',
    corridor: 'Tikonia → Kathgodam',
    timeStamp: '03:15 PM',
    accentGradient: 'from-rose-950/85 via-slate-900 to-amber-950/80',
    badgeText: '4-Digit OTP Lock',
    image: '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
    fallbackImage: '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
  },
  {
    id: 'scene-6',
    frame: '06',
    title: 'Golden-Hour Return',
    subtitle: 'Live telemetry and one-tap SOS keep evening campus returns calm and visible.',
    corridor: 'Amrapali Campus',
    timeStamp: '06:20 PM',
    accentGradient: 'from-indigo-950 via-slate-900 to-emerald-950',
    badgeText: 'Live GPS + SOS',
    image: '/photos/stylized-gate-opens-serene-landscape-sunset_1294240-57777.webp',
    fallbackImage: '/photos/cartoon-alley-3d-animation-style-kids_720722-6795.webp',
  },
];

const haldwaniCorridors = [
  {
    stop: 'Amrapali University, Lamachaur',
    tag: 'CAMPUS HUB',
    eta: '0 min',
    fare: 'Base Zone',
    activePools: '6 active pools',
    note: 'Primary student & buggy pickup loop with instant 15-minute gate pass sync.',
  },
  {
    stop: 'Kaladhungi Road & Gate 1',
    tag: 'MAIN CORRIDOR',
    eta: '4–6 min',
    fare: '₹20–₹30',
    activePools: '9 active pools',
    note: 'High-frequency morning & evening commute lane connecting hostels and labs.',
  },
  {
    stop: 'Kusumkhera Junction',
    tag: 'RESIDENTIAL LINK',
    eta: '8–11 min',
    fare: '₹30–₹40',
    activePools: '5 active pools',
    note: 'Popular daily student carpool and two-wheeler route across Haldwani.',
  },
  {
    stop: 'Tikonia Chouraha & Kathgodam',
    tag: 'CITY & RAIL',
    eta: '15–20 min',
    fare: '₹45–₹60',
    activePools: '4 active pools',
    note: 'Direct shared rides for trains, coaching hubs, and weekend city errands.',
  },
];

const builtForCampusTransit = [
  {
    title: '15-Min Geo-Fenced Gate Pass',
    detail: 'Timed QR passes with campus perimeter checks and guard portal verification.',
    metric: '15:00 TIMER',
    icon: Timer,
  },
  {
    title: '4-Digit OTP & Verified Circles',
    detail: 'PIN-gated boarding and campus-rooted ride circles built for student trust.',
    metric: 'PIN PROTECTED',
    icon: ShieldCheck,
  },
  {
    title: 'Realtime Telemetry & SOS',
    detail: 'Track active movement on live maps with immediate safety controls close by.',
    metric: 'LIVE GPS',
    icon: Radio,
  },
  {
    title: 'Fair Peer Fuel Sharing',
    detail: 'Transparent per-seat or fuel-split fares without confusing haggling.',
    metric: 'TRANSPARENT SPLIT',
    icon: Users,
  },
];

const communities = [
  {
    title: 'College',
    detail: 'Find classmates and campus-approved pickup points.',
    icon: Building2,
    color: 'text-amber-500',
  },
  {
    title: 'Workplace',
    detail: 'Match with colleagues sharing your daily schedule.',
    icon: BadgeCheck,
    color: 'text-emerald-600',
  },
  {
    title: 'Area',
    detail: 'Coordinate with verified neighbors on the same route.',
    icon: MapPinned,
    color: 'text-rose-600',
  },
];

export const EditorialChapters: React.FC = () => {
  const { setActiveTab } = useBuggyRide();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(sixRoadScenes[0].id);
  const [selectedCorridorIdx, setSelectedCorridorIdx] = useState<number>(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.road-scene-story-card', {
        y: 22,
        duration: 0.5,
        stagger: { amount: 0.3, from: 'start' },
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.road-scenes-grid',
          start: 'top 88%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const activeScene =
    sixRoadScenes.find((scene) => scene.id === selectedSceneId) || sixRoadScenes[0];

  return (
    <div ref={rootRef} className="space-y-8 sm:space-y-10">
      {/* Chapter 01 — How It Works */}
      <section
        id="how-it-works"
        className="story-chapter relative z-10 grid scroll-mt-24 gap-8 overflow-hidden rounded-[2rem] border border-[#E8DDC9] bg-[#F4EBDC]/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:p-10 lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-7">
          <p className="editorial-kicker">01 — HOW IT WORKS</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
            Post it. Match it. Share the <span className="text-[#E11D48]">fuel.</span>
          </h2>
          <div className="mt-7 grid grid-cols-3 gap-3">
            {[
              ['COST', 'Fuel share'],
              ['WHO', 'Your community'],
              ['PICKUP', '4-Digit OTP'],
            ].map(([label, value]) => (
              <div
                key={label}
                className="story-stat-pill rounded-xl border-t border-slate-300 bg-white/55 p-3 transition-transform duration-300 hover:-translate-y-0.5 dark:border-white/15 dark:bg-white/[0.03]"
              >
                <p className="font-mono text-[9px] font-bold tracking-[.14em] text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100 sm:text-sm">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('gate-pass')}
          className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-emerald-800/10 bg-[#123B32] p-5 text-left text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl lg:col-span-5"
        >
          <span>
            <span className="block font-mono text-[9px] font-bold tracking-[.16em] text-emerald-200">
              QUICK LAUNCH
            </span>
            <span className="mt-1 block font-display text-xl font-extrabold">
              15-Minute Geo-Fenced Gate Pass
            </span>
            <span className="mt-2 block text-xs text-emerald-50/75">
              A timed QR pass, synced with the guard portal.
            </span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </button>
      </section>

      {/* Chapter 02 — Six Scenes From The Road + Story Photo Strip */}
      <section id="scenes" className="story-chapter relative z-10 scroll-mt-24 space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="editorial-kicker">02 — SCENES FROM THE COMMUTE</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
              Six scenes from the road.
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <Camera className="h-3.5 w-3.5" />
            <span>STORY REEL • {activeScene.frame} / 06</span>
          </div>
        </div>

        {/* Interactive Story Spotlight Banner */}
        <div
          key={activeScene.id}
          className={`animate-fade-in relative min-h-[240px] overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br ${activeScene.accentGradient} p-6 text-white shadow-xl sm:p-8`}
        >
          <img
            src={activeScene.image}
            alt={`${activeScene.title} — ${activeScene.corridor}`}
            onError={(e) => {
              const target = e.currentTarget;
              if (target.dataset.fallbackApplied) return;
              target.dataset.fallbackApplied = 'true';
              target.src = activeScene.fallbackImage;
            }}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55 transition-transform duration-700"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071014]/90 via-[#071014]/65 to-[#071014]/35" />
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                <span className="rounded-full bg-white/10 px-2.5 py-1">
                  SCENE {activeScene.frame}
                </span>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-1">
                  {activeScene.corridor}
                </span>
                <span className="text-slate-300">{activeScene.timeStamp}</span>
              </div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {activeScene.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                {activeScene.subtitle}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <span className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3.5 py-2 font-mono text-xs font-bold text-amber-200">
                {activeScene.badgeText}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('find-rides')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <span>Explore Rides</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Six Story Photo Cards Grid */}
        <div className="road-scenes-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sixRoadScenes.map((scene) => {
            const isSelected = scene.id === activeScene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => setSelectedSceneId(scene.id)}
                className={`road-scene-story-card scene-card group relative flex min-h-[210px] cursor-pointer flex-col justify-between overflow-hidden rounded-[1.5rem] border p-5 text-left text-white transition-all duration-300 ${
                  isSelected
                    ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                    : 'border-slate-800/80 hover:border-emerald-400/50'
                }`}
              >
                <img
                  src={scene.image}
                  alt={`${scene.title} — ${scene.corridor}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.dataset.fallbackApplied) return;
                    target.dataset.fallbackApplied = 'true';
                    target.src = scene.fallbackImage;
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t from-[#071014]/95 via-[#071014]/55 to-[#071014]/25 transition-opacity duration-300 ${
                    isSelected ? 'opacity-80' : 'opacity-90 group-hover:opacity-75'
                  }`}
                />
                <div className="relative z-10 flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.16em]">
                  <span className="rounded-full bg-black/35 px-2.5 py-1 text-emerald-300 backdrop-blur-sm">
                    FRAME {scene.frame}
                  </span>
                  <span className="rounded-full bg-black/35 px-2.5 py-1 text-amber-200 backdrop-blur-sm">
                    {scene.timeStamp}
                  </span>
                </div>

                <div className="relative z-10 mt-8 space-y-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-200/90">
                    {scene.corridor}
                  </p>
                  <h3 className="font-display text-lg font-extrabold leading-snug text-white">
                    {scene.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-200/85">
                    {scene.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <AnimatedVehicleFleet onExploreRides={() => setActiveTab('find-rides')} />
        <CommuteSceneCards />
        <FannedCardDeck />
      </section>

      {/* Chapter 03 — Rolling Through Amrapali & Haldwani */}
      <section
        id="haldwani-corridor"
        className="story-chapter relative z-10 scroll-mt-24 rounded-[2rem] border border-emerald-500/20 bg-[#0D1520] p-6 text-white shadow-xl sm:p-10"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker text-emerald-300">
              03 — ROLLING THROUGH AMRAPALI &amp; HALDWANI
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-white sm:text-5xl">
              Every turn from campus to town.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Designed around real Haldwani transit stops, student pickup points, and daily corridor rhythms.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('live-tracker')}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 font-mono text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Open Live Corridor Map</span>
          </button>
        </div>

        {/* Interactive 4-Stop Corridor Cards */}
        <div className="corridor-story-grid mt-7 grid gap-4 md:grid-cols-2">
          {haldwaniCorridors.map((item, idx) => {
            const isSelected = selectedCorridorIdx === idx;
            return (
              <article
                key={item.stop}
                onClick={() => setSelectedCorridorIdx(idx)}
                className={`corridor-story-card group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 ${
                  isSelected
                    ? 'border-emerald-400/60 bg-emerald-500/10 shadow-[0_12px_32px_rgba(16,185,129,0.16)]'
                    : 'border-white/10 bg-white/[0.04] hover:border-emerald-400/40 hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 font-mono text-xs font-bold text-emerald-300">
                      0{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-amber-300">
                          {item.tag}
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9.5px] text-emerald-200">
                          {item.activePools}
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-display text-lg font-extrabold text-white">
                        {item.stop}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                    {item.fare}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {item.note}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <MapPin className="h-3.5 w-3.5" /> Est. {item.eta}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('find-rides');
                    }}
                    className="cursor-pointer font-semibold text-white transition group-hover:text-emerald-300"
                  >
                    Find rides &rarr;
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Embedded Interactive Haldwani & Amrapali Route Map */}
        <div className="mt-6">
          <HaldwaniCampusMap initialMode="city" height="360px" showSimControls />
        </div>
      </section>

      {/* Chapter 04 — Built For Real Campus Transit */}
      <section
        id="campus-transit"
        className="story-chapter relative z-10 scroll-mt-24 rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:p-10"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-kicker">04 — BUILT FOR REAL CAMPUS TRANSIT</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
              Engineered for daily student movement.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-amber-500/15 px-3.5 py-1.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CAMPUS-FIRST ARCHITECTURE</span>
          </span>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {builtForCampusTransit.map(({ title, detail, metric, icon: Icon }, index) => (
            <article
              key={title}
              className="stagger-item flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAF7F0] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg dark:border-white/10 dark:bg-[#0D1420]"
              style={{ '--stagger-index': index } as React.CSSProperties}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-md bg-slate-900/5 px-2 py-1 font-mono text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {metric}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Chapter 05 — Why We Built It */}
      <section
        id="communities"
        className="story-chapter relative z-10 scroll-mt-24 rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:p-10"
      >
        <p className="editorial-kicker">05 — WHY WE BUILT IT</p>
        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] text-slate-900 dark:text-white sm:text-5xl">
          Empty seats. Same road.
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Three ways to ride together, rooted in communities you know.
        </p>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {communities.map(({ title, detail, icon: Icon, color }, index) => (
            <article
              key={title}
              className="stagger-item rounded-2xl border border-slate-200 bg-[#FAF7F0] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#0D1420]"
              style={{ '--stagger-index': index } as React.CSSProperties}
            >
              <Icon className={`h-6 w-6 ${color}`} />
              <h3 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Chapter 06 — Trust & Safety */}
      <section
        id="safety"
        className="story-chapter relative z-10 grid scroll-mt-24 gap-6 rounded-[2rem] bg-[#111827] p-6 text-white shadow-2xl sm:p-10 lg:grid-cols-2 lg:items-center"
      >
        <div>
          <p className="editorial-kicker">06 — TRUST &amp; SAFETY</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.05em] sm:text-5xl">
            Safety built into every trip.
          </h2>
          <p className="mt-3 text-lg font-bold text-emerald-300">
            सुरक्षित और भरोसेमंद सफर।
          </p>
          <div className="mt-7 space-y-3">
            {[
              ['4-digit PIN verification', 'Confirm the pickup with your driver.'],
              ['Women-only ride circles', 'Connect through a verified campus community.'],
              [
                '15-Min Geo-Fenced Gate Pass & 1-Tap SOS',
                'Pass activity syncs to Gate 1; SOS keeps emergency tools close.',
              ],
            ].map(([title, detail]) => (
              <div
                key={title}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition hover:border-emerald-400/30 hover:bg-white/[0.08]"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <p className="text-xs leading-relaxed">
                  <strong className="block text-sm text-white">{title}</strong>
                  <span className="text-slate-300">{detail}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-amber-300/20 bg-[#0A0F18] p-5 sm:p-7">
          <p className="font-mono text-[10px] font-bold tracking-[.16em] text-amber-300">
            HOW PICKUP WORKS
          </p>
          <p className="mt-2 text-sm font-bold text-white">
            Show your driver the pickup PIN
          </p>
          <div
            className="mt-5 flex gap-2"
            aria-label="Example four-digit pickup PIN"
          >
            {['4', '8', '2', '9'].map((digit, index) => (
              <span
                key={`${digit}-${index}`}
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-amber-300/50 bg-amber-300/10 font-mono text-2xl font-extrabold text-amber-200 shadow-[0_0_22px_rgba(245,158,11,.16)] transition-transform duration-300 hover:-translate-y-1"
              >
                {digit}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};