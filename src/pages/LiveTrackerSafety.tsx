import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { getTranslations } from '../utils/i18n';
import { broadcastDriverLocation } from '../services/liveTrackingService';
import { calculateDistanceMeters } from '../utils/geoFence';
import { isDemoModeEnabled } from '../utils/demoMode';
import { QRCodeSVG } from 'qrcode.react';
import {
  Navigation,
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  IndianRupee,
  Fuel,
  Sparkles,
  Clock,
  MapPin,
  Radio,
} from 'lucide-react';
import { SosEmergencyModal } from '../components/ToastAndModals';
import { HaldwaniCampusMap } from '../components/HaldwaniCampusMap';

gsap.registerPlugin(ScrollTrigger);

export const LiveTrackerSafety: React.FC = () => {
  const { isSosActive, language, activeBooking, user, addToast } = useBuggyRide();
  const t = getTranslations(language);
  const demoEnabled = isDemoModeEnabled();
  const activeRideId = activeBooking?.rideId || 'live-campus-corridor';
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [isSosModalOpen, setIsSosModalOpen] = useState<boolean>(false);

  const [isGpsLive, setIsGpsLive] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [livePosition, setLivePosition] = useState<{
    lat: number;
    lng: number;
    heading?: number;
  } | null>(null);
  const lastBroadcastRef = useRef<number>(0);
  const [tripProgress, setTripProgress] = useState<number>(35);
  const [etaMinutes, setEtaMinutes] = useState<number>(14);
  const [distanceRemainingKm, setDistanceRemainingKm] = useState<number>(6.2);

  const [distanceKm, setDistanceKm] = useState<number>(12);
  const [mileageKmPerL, setMileageKmPerL] = useState<number>(45);
  const [fuelPriceInr, setFuelPriceInr] = useState<number>(95);
  const [coRidersCount, setCoRidersCount] = useState<number>(2);

  const [activeInsightTab, setActiveInsightTab] = useState<'forecast' | 'routes'>(
    'forecast'
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.tracker-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.tracker-panel-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isGpsLive) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, heading, speed } = pos.coords;
        const safeHeading =
          typeof heading === 'number' && !Number.isNaN(heading) ? heading : 0;
        const safeSpeed =
          typeof speed === 'number' && !Number.isNaN(speed) ? speed : 0;

        setLivePosition({ lat: latitude, lng: longitude, heading: safeHeading });

        // Compute distance to Tikonia Chouraha / Haldwani destination
        const remMeters = calculateDistanceMeters(latitude, longitude, 29.2183, 79.513);
        const remKm = Math.max(0.1, Number((remMeters / 1000).toFixed(1)));
        setDistanceRemainingKm(remKm);
        setEtaMinutes(Math.max(1, Math.round(remKm * 2.2)));
        setTripProgress(
          Math.min(
            100,
            Math.max(5, Math.round((1 - remKm / Math.max(1, distanceKm)) * 100))
          )
        );

        const nowMs = Date.now();
        if (nowMs - lastBroadcastRef.current >= 3500) {
          lastBroadcastRef.current = nowMs;
          void broadcastDriverLocation({
            rideId: activeRideId,
            driverId: user.roll,
            lat: latitude,
            lng: longitude,
            heading: safeHeading,
            speed: safeSpeed,
            updatedAt: new Date(nowMs).toISOString(),
          });
        }
      },
      (err) => {
        addToast(`GPS stream error: ${err.message}`, 'warning');
        setIsGpsLive(false);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isGpsLive, activeRideId, user.roll, distanceKm, addToast]);

  useEffect(() => {
    if (!isSimulating) return;
    const interval = window.setInterval(() => {
      setTripProgress((prev) => {
        if (prev >= 98.5) {
          setIsSimulating(false);
          setDistanceRemainingKm(0);
          setEtaMinutes(0);
          return 100;
        }
        const next = Math.min(100, Number((prev + 1.5).toFixed(1)));
        const totalDistance = Math.max(1, distanceKm);
        const rem = Math.max(
          0.1,
          Number((totalDistance * (1 - next / 100)).toFixed(1))
        );
        setDistanceRemainingKm(rem);
        setEtaMinutes(Math.max(1, Math.round(rem * 2.2)));
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isSimulating, distanceKm]);

  const handleToggleSimulation = () => {
    if (isSimulating) {
      setIsSimulating(false);
      return;
    }
    if (tripProgress >= 100) {
      setTripProgress(0);
      setDistanceRemainingKm(distanceKm);
      setEtaMinutes(Math.max(1, Math.round(distanceKm * 2.2)));
    }
    setIsSimulating(true);
  };

  const totalLiters = distanceKm / Math.max(1, mileageKmPerL);
  const totalFuelCost = Math.round(totalLiters * fuelPriceInr);
  const perPersonSplit = Math.max(
    10,
    Math.round(totalFuelCost / Math.max(1, coRidersCount))
  );
  const co2Saved = Number((distanceKm * 0.12 * Math.max(0, coRidersCount - 1)).toFixed(1));

  const upiPayUri = `upi://pay?pa=buggyride@upi&pn=BuggyRideSplit&am=${perPersonSplit}&cu=INR&tn=CampusRideFuelSplit`;

  const checkpoints = [
    { name: 'Main Gate 1', pct: 0, passed: tripProgress >= 0 },
    { name: 'Gate 2 Labs', pct: 33, passed: tripProgress >= 33 },
    { name: 'Kaladhungi Road', pct: 66, passed: tripProgress >= 66 },
    { name: 'Tikonia City Center', pct: 100, passed: tripProgress >= 98 },
  ];

  const rushHourData = [
    { hour: '07:30 AM', congestionPct: 22, level: 'Low' },
    { hour: '08:00 AM', congestionPct: 88, level: 'Peak' },
    { hour: '09:00 AM', congestionPct: 94, level: 'Critical' },
    { hour: '11:30 AM', congestionPct: 35, level: 'Normal' },
    { hour: '01:15 PM', congestionPct: 76, level: 'High' },
    { hour: '03:30 PM', congestionPct: 40, level: 'Normal' },
    { hour: '04:45 PM', congestionPct: 92, level: 'Peak' },
    { hour: '06:00 PM', congestionPct: 65, level: 'Moderate' },
  ];

  return (
    <div ref={pageRef} className="space-y-6 pb-16">
      {/* Editorial Story Header */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-cyan-500/25 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.28)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="tracker-hero-stagger inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">
              <Radio className="h-3.5 w-3.5 text-cyan-400" />
              <span>04 // LIVE CORRIDOR TELEMETRY &amp; SOS</span>
            </div>
            <h1 className="tracker-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.pages.liveTrackerTitle}
            </h1>
            <p className="tracker-hero-stagger max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Real-time route telemetry, AI gate congestion forecasts, and automatic fair
              UPI fuel splits.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsSosModalOpen(true)}
            className={`tracker-hero-stagger btn-haptic relative flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold shadow-lg transition-all hover:scale-[1.02] active:scale-95 sm:text-sm ${
              isSosActive
                ? 'animate-pulse bg-red-600 text-white shadow-red-600/40'
                : 'bg-red-500 text-white shadow-red-500/25 hover:bg-red-600'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            <ShieldAlert className="h-4 w-4 text-white" />
            <span>{isSosActive ? 'SOS ALERT ACTIVE (VIEW)' : '1-Tap Campus SOS'}</span>
          </button>
        </div>
      </div>

      {/* Live Trip Simulation Strip */}
      <section className="tracker-panel-reveal scene-card grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 border-t-white/90 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
              </span>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Live trip simulation
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
              {tripProgress >= 100
                ? 'ARRIVED'
                : `${Math.round(tripProgress)}% complete`}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-[width] duration-700"
              style={{ width: `${tripProgress}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {checkpoints.map((checkpoint) => (
              <span
                key={checkpoint.name}
                className={`inline-flex items-center gap-1.5 ${
                  checkpoint.passed ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                {checkpoint.name}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <div className="mr-auto flex gap-3 text-xs lg:mr-2">
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <strong className="font-mono text-slate-900 dark:text-white">
                {etaMinutes}m
              </strong>{' '}
              ETA
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              <strong className="font-mono text-slate-900 dark:text-white">
                {distanceRemainingKm.toFixed(1)} km
              </strong>{' '}
              left
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsSimulating(false);
              if (
                !isGpsLive &&
                (typeof navigator === 'undefined' || !navigator.geolocation)
              ) {
                addToast('Geolocation is not supported in this browser.', 'warning');
                return;
              }
              setIsGpsLive((prev) => !prev);
            }}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-[0.97] ${
              isGpsLive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isGpsLive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isGpsLive ? t.common.stopTrip : t.common.startTrip}
          </button>
          {demoEnabled && (
            <button
              type="button"
              onClick={handleToggleSimulation}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-50 px-3 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
            >
              {isSimulating ? 'Pause GPS Demo' : 'Simulate GPS Demo'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsGpsLive(false);
              setIsSimulating(false);
              setLivePosition(null);
              setTripProgress(0);
              setEtaMinutes(Math.max(1, Math.round(distanceKm * 2.2)));
              setDistanceRemainingKm(distanceKm);
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </section>

      {/* AI Peak-Hour Congestion & Routes Predictor */}
      <div className="tracker-panel-reveal scene-card space-y-5 rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-3 dark:border-gray-800 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-purple-100 p-2 text-purple-600 dark:bg-purple-950/60">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-gray-900 dark:text-white">
                AI Campus Gate Rush-Hour Congestion Predictor
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Predictive load modeling across {CAMPUS_CONFIG.universityShortName}{' '}
                gates based on class schedules &amp; parking telemetry.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <div
              className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
              role="tablist"
              aria-label="Commute insights"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeInsightTab === 'forecast'}
                onClick={() => setActiveInsightTab('forecast')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  activeInsightTab === 'forecast'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Forecast
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeInsightTab === 'routes'}
                onClick={() => setActiveInsightTab('routes')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  activeInsightTab === 'routes'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Routes
              </button>
            </div>
          </div>
        </div>

        {activeInsightTab === 'forecast' ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-500">
              <span>Gate Congestion Index Throughout the Day</span>
              <span>High demand at 09:00 AM exam slots</span>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2 sm:grid-cols-8">
              {rushHourData.map((slot, idx) => {
                let barColor = 'bg-emerald-500';
                if (slot.congestionPct > 80) barColor = 'bg-red-500';
                else if (slot.congestionPct > 60) barColor = 'bg-amber-500';

                return (
                  <div
                    key={slot.hour}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-gray-100 bg-gray-50 p-2 dark:border-gray-800 dark:bg-gray-800/40"
                  >
                    <span className="font-mono text-[10px] text-gray-400">
                      {slot.hour}
                    </span>
                    <div className="flex h-20 w-full flex-col justify-end overflow-hidden rounded-lg bg-gray-200 p-0.5 dark:bg-gray-700">
                      <div
                        className={`animate-chart-bar w-full rounded-md ${barColor}`}
                        style={
                          {
                            height: `${slot.congestionPct}%`,
                            '--stagger': idx,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                    <span className="font-display text-xs font-extrabold text-gray-900 dark:text-white">
                      {slot.congestionPct}%
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                        slot.level === 'Critical' || slot.level === 'Peak'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                          : slot.level === 'High'
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}
                    >
                      {slot.level}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CAMPUS_CONFIG.officialBuggyRoutes.map((route, index) => (
              <div
                key={route.id}
                className="stagger-item rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/25"
                style={{ '--stagger': index } as React.CSSProperties}
              >
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {route.id} · {route.distanceKm} km
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {route.name}
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Every {route.frequencyMinutes} min · ₹{route.fareInr} ·{' '}
                  {route.isCovered ? 'Covered' : 'Open-air'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="tracker-panel-reveal space-y-6 lg:col-span-7">
          <div className="scene-card space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-emerald-600" />
                <h2 className="font-display text-base font-bold text-gray-900 dark:text-white">
                  Interactive Haldwani &amp; Amrapali University Map
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                UK-04 Haldwani Express
              </span>
            </div>

            <HaldwaniCampusMap
              initialMode="city"
              height="420px"
              showSimControls={demoEnabled}
              activeRideId={activeRideId}
              livePosition={livePosition}
            />
          </div>
        </div>

        <div className="tracker-panel-reveal space-y-6 lg:col-span-5">
          <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Fuel className="h-5 w-5 text-emerald-600" />
                <h2 className="font-display text-base font-bold text-gray-900 dark:text-white">
                  Automatic UPI Fuel Splitter
                </h2>
              </div>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Fair Fare Engine
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                    Trip Distance (km)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                    Mileage (km / Liter)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="80"
                    value={mileageKmPerL}
                    onChange={(e) => setMileageKmPerL(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                    Fuel Price (₹ / Liter)
                  </label>
                  <input
                    type="number"
                    min="70"
                    max="150"
                    value={fuelPriceInr}
                    onChange={(e) => setFuelPriceInr(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-gray-700 dark:text-gray-300">
                    Co-Riders (1–4 People)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={coRidersCount}
                    onChange={(e) => setCoRidersCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 p-2.5 font-mono font-bold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total Fuel Consumed:
                  </span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">
                    {totalLiters.toFixed(2)} Liters
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total Fuel Cost:
                  </span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">
                    ₹{totalFuelCost}
                  </span>
                </div>
                <div className="flex items-center justify-between font-semibold text-emerald-700 dark:text-emerald-300">
                  <span>Carbon Saved (pooling):</span>
                  <span>🌿 {co2Saved} kg CO₂</span>
                </div>
                <div className="flex items-center justify-between border-t border-emerald-200 pt-2 dark:border-emerald-800/80">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    Per-Person Fair Split:
                  </span>
                  <span className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    ₹{perPersonSplit}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                <span className="flex items-center gap-1 text-[11px] font-bold text-gray-700 dark:text-gray-300">
                  <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
                  Instant UPI Split Payment Code
                </span>

                <div className="rounded-xl border border-gray-200 bg-[#FFFFFF] p-3 shadow-xs">
                  <QRCodeSVG
                    value={upiPayUri}
                    size={140}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                  />
                </div>

                <p className="font-mono text-[10px] text-gray-500">
                  Scan via GPay, PhonePe, Paytm or Cred (₹{perPersonSplit})
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SosEmergencyModal
        isOpen={isSosModalOpen}
        onClose={() => setIsSosModalOpen(false)}
      />
    </div>
  );
};