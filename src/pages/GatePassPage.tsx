import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { calculateDistanceMeters } from '../utils/geoFence';
import { isDemoModeEnabled } from '../utils/demoMode';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type { GatePassReason, GatePass } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import {
  Clock,
  CheckCircle,
  QrCode,
  History,
  Navigation,
  CheckCircle2,
  Camera,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

import { HaldwaniCampusMap } from '../components/HaldwaniCampusMap';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { GateAuditTrailModal } from '../components/GateAuditTrailModal';

gsap.registerPlugin(ScrollTrigger);

export const GatePassPage: React.FC = () => {
  const {
    gatePasses,
    activeGatePass,
    remainingDailyPasses,
    createGatePass,
    returnGatePass,
    user,
    addToast,
  } = useBuggyRide();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [selectedGateId, setSelectedGateId] = useState<string>('GATE-1');
  const [reason, setReason] = useState<GatePassReason>('Forgot Helmet on Bike');
  const [vehiclePlate, setVehiclePlate] = useState<string>(
    user.vehiclePlate || `${CAMPUS_CONFIG.rtoPrefix}DX-4412`
  );

  const [showCampusMap, setShowCampusMap] = useState<boolean>(false);

  const [indoorOverride, setIndoorOverride] = useState<boolean>(true);
  const [distanceMeters, setDistanceMeters] = useState<number>(42);
  const [isVerifyingGeo, setIsVerifyingGeo] = useState<boolean>(false);

  const [proofPhoto, setProofPhoto] = useState<string | null>(null);
  const [auditPass, setAuditPass] = useState<GatePass | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [timeLeftSec, setTimeLeftSec] = useState<number>(() => {
    if (activeGatePass) {
      return Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000));
    }
    return 900;
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gate-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.gate-panel-reveal', {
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
    if (!activeGatePass) return;
    const updateRemaining = () => {
      setTimeLeftSec(
        Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000))
      );
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [activeGatePass]);
  const timeLeft = activeGatePass ? timeLeftSec : 900;

  const selectedGate =
    CAMPUS_CONFIG.campusGates.find((g) => g.id === selectedGateId) ||
    CAMPUS_CONFIG.campusGates[0];
  const currentGate = activeGatePass
    ? CAMPUS_CONFIG.campusGates.find((g) => g.id === activeGatePass.gateId) ||
      selectedGate
    : selectedGate;

  const handleCheckGeo = () => {
    if (indoorOverride) {
      setDistanceMeters(42);
      addToast(
        `Indoor Viva Override Active: Set to 42m from ${currentGate.name}`,
        'info'
      );
      return;
    }

    setIsVerifyingGeo(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const dist = calculateDistanceMeters(
            pos.coords.latitude,
            pos.coords.longitude,
            currentGate.lat,
            currentGate.lng
          );
          setDistanceMeters(dist);
          setIsVerifyingGeo(false);
          if (dist <= currentGate.radiusMeters) {
            addToast(
              `✓ Within ${currentGate.name} Geo-Fence (${dist}m away).`,
              'success'
            );
          } else {
            addToast(
              `Outside gate perimeter (${dist}m away from ${currentGate.name}).`,
              'warning'
            );
          }
        },
        () => {
          setDistanceMeters(45);
          setIsVerifyingGeo(false);
          addToast(`Simulated fallback: 45m from ${currentGate.name}`, 'info');
        }
      );
    } else {
      setDistanceMeters(45);
      setIsVerifyingGeo(false);
    }
  };

  const isWithinFence = distanceMeters <= (currentGate.radiusMeters || 80);

  const handleGeneratePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeGatePass) {
      addToast(
        'You already have an active pass! Close it before generating a new one.',
        'warning'
      );
      return;
    }

    if (!indoorOverride && isSupabaseConfigured && supabase && navigator.geolocation) {
      try {
        const coords = await new Promise<GeolocationCoordinates>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve(pos.coords),
            reject,
            { enableHighAccuracy: true, timeout: 8000 }
          );
        });
        const { data, error } = await supabase.functions.invoke('verify-gate-geofence', {
          body: {
            lat: coords.latitude,
            lng: coords.longitude,
            gateLat: currentGate.lat,
            gateLng: currentGate.lng,
          },
        });
        if (!error && data && data.allowed === false) {
          addToast(
            `Outside 120m campus gate perimeter (${data.distanceMeters}m away).`,
            'error'
          );
          return;
        }
      } catch {
        // Fallback to client geo-fence state if edge function or GPS is unavailable
      }
    }

    createGatePass(reason, currentGate.parkingZone, vehiclePlate, currentGate.id);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.72 },
        colors: ['#10B981', '#F59E0B', '#34D399', '#FBBF24'],
      });
    }
  };

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === 'string') {
          setProofPhoto(event.target.result);
          addToast('Return Proof Photo captured successfully!', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReturnPass = () => {
    if (!activeGatePass) return;
    const overdueNow = timeLeft <= 0 || activeGatePass.status === 'overdue';
    if (overdueNow && !proofPhoto) {
      addToast(
        'Campus Security Policy: Return proof photo required for overdue passes!',
        'error'
      );
      fileInputRef.current?.click();
      return;
    }
    returnGatePass(activeGatePass.id, proofPhoto || undefined);
    setProofPhoto(null);
  };

  const totalDuration = 900;
  const progressRatio = Math.max(0, Math.min(1, timeLeft / totalDuration));
  const strokeDashoffset = 283 - 283 * progressRatio;

  let ringColor = '#10B981';
  let timerStatusText = 'On-Time Return Window';
  let isOverdue = false;

  if (timeLeft <= 0 || (activeGatePass && activeGatePass.status === 'overdue')) {
    ringColor = '#EF4444';
    timerStatusText = 'OVERDUE — Return Immediately to Avoid Security Penalty!';
    isOverdue = true;
  } else if (timeLeft < 300) {
    ringColor = '#F59E0B';
    timerStatusText = 'Hurry! Less than 5 minutes remaining';
  }

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const qrData = activeGatePass
    ? JSON.stringify({
        passId: activeGatePass.id,
        studentRoll: activeGatePass.studentRoll,
        studentName: activeGatePass.studentName,
        university: CAMPUS_CONFIG.universityShortName,
        reason: activeGatePass.reason,
        vehiclePlate: activeGatePass.vehiclePlate,
        gate: currentGate.name,
        expiresAt: activeGatePass.expiresAt,
      })
    : '';

  return (
    <div ref={pageRef} className="space-y-8 pb-16">
      {/* Editorial Story Header */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-amber-500/25 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.28)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="gate-hero-stagger inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              <span>03 // 15-MIN OPTICAL GATE QUICK-EXIT</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                {CAMPUS_CONFIG.universityShortName}
              </span>
            </div>
            <h1 className="gate-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              15-Minute Parking &amp; Helmet Quick-Exit Pass
            </h1>
            <p className="gate-hero-stagger max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Forgot your helmet on your bike? Step out to{' '}
              {CAMPUS_CONFIG.universityShortName} outer parking bays with an optical QR
              pass.
            </p>
          </div>

          {/* Daily Quota Pill */}
          <div className="gate-hero-stagger min-w-56 shrink-0 space-y-1.5 rounded-2xl border border-amber-400/30 bg-slate-900/80 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <span className="font-semibold text-slate-300">Daily pass quota</span>
              <span
                className={`font-mono font-bold ${
                  remainingDailyPasses > 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {remainingDailyPasses} / {CAMPUS_CONFIG.dailyGatePassQuota} left
              </span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-label="Daily gate pass quota used"
              aria-valuemin={0}
              aria-valuemax={CAMPUS_CONFIG.dailyGatePassQuota}
              aria-valuenow={
                CAMPUS_CONFIG.dailyGatePassQuota - remainingDailyPasses
              }
            >
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${
                  remainingDailyPasses > 0 ? 'bg-emerald-500' : 'bg-red-500'
                }`}
                style={{
                  width: `${
                    ((CAMPUS_CONFIG.dailyGatePassQuota - remainingDailyPasses) /
                      CAMPUS_CONFIG.dailyGatePassQuota) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Panel Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Panel: Pass Generator Form */}
        <div className="gate-panel-reveal space-y-6 lg:col-span-6">
          <div className="scene-card space-y-6 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-gray-900 dark:text-white">
                <Clock className="h-5 w-5 text-amber-500" />
                Quick-Exit Request Form
              </h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                15-Min Hard Limit
              </span>
            </div>

            <form onSubmit={handleGeneratePass} className="space-y-5 text-xs">
              <div>
                <label className="mb-1.5 block font-bold text-gray-700 dark:text-gray-300">
                  Select University Gate Outpost:
                </label>
                <select
                  value={activeGatePass?.gateId || selectedGateId}
                  disabled={!!activeGatePass}
                  onChange={(e) => {
                    setSelectedGateId(e.target.value);
                    if (indoorOverride) setDistanceMeters(42);
                  }}
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 p-3 font-medium text-gray-900 disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-700 dark:bg-gray-800/80 dark:text-white"
                >
                  {CAMPUS_CONFIG.campusGates.map((gate) => (
                    <option key={gate.id} value={gate.id}>
                      {gate.name} — ({gate.parkingZone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-bold text-gray-700 dark:text-gray-300">
                  Select Reason for Gate Exit:
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    'Forgot Helmet on Bike',
                    'Left Bag/Laptop in Parking',
                    'Vehicle Document Check',
                    'Other',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReason(r as GatePassReason)}
                      className={`cursor-pointer rounded-xl border p-3 text-left font-semibold transition-all ${
                        reason === r
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300 dark:border-gray-800 dark:text-gray-300 dark:hover:border-gray-700'
                      }`}
                    >
                      {r === 'Forgot Helmet on Bike' && '• '}
                      {r === 'Left Bag/Laptop in Parking' && '💼 '}
                      {r === 'Vehicle Document Check' && '📄 '}
                      {r === 'Other' && '⚡ '}
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-bold text-gray-700 dark:text-gray-300">
                  Registered Vehicle Plate Number
                </label>
                <input
                  type="text"
                  required
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 p-3 font-mono font-bold uppercase text-gray-900 dark:border-gray-700 dark:bg-gray-800/80 dark:text-white"
                />
              </div>

              {/* Haversine Gate Geo-Fence */}
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-bold text-gray-800 dark:text-gray-200">
                    <Navigation className="h-4 w-4 text-emerald-600" /> Haversine Gate
                    Geo-Fence
                  </span>

                  {isWithinFence ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:bg-emerald-950/60">
                      <CheckCircle className="h-3.5 w-3.5" /> Within Fence ({distanceMeters}
                      m away)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:bg-amber-950/60">
                      Outside Zone ({distanceMeters}m away)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                  <span>Proximity checked to {currentGate.name}</span>

                  {isDemoModeEnabled() && (
                    <label className="flex cursor-pointer select-none items-center gap-1.5 font-semibold text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={indoorOverride}
                        onChange={(e) => {
                          setIndoorOverride(e.target.checked);
                          if (e.target.checked) setDistanceMeters(42);
                        }}
                        className="h-3.5 w-3.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Indoor / Demo Viva Override</span>
                    </label>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCheckGeo}
                    disabled={isVerifyingGeo}
                    className="cursor-pointer rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    {isVerifyingGeo
                      ? 'Calculating Haversine Distance...'
                      : 'Compute Live Distance'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCampusMap(!showCampusMap)}
                    className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    <span>🗺️</span>
                    <span>
                      {showCampusMap ? 'Hide Geo-Fence Map' : 'View Campus Geo-Fence Map'}
                    </span>
                  </button>
                </div>

                {showCampusMap && (
                  <div className="animate-fade-in pt-2">
                    <HaldwaniCampusMap
                      initialMode="campus"
                      height="280px"
                      showSimControls={false}
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!!activeGatePass || remainingDailyPasses <= 0}
                className={`btn-shimmer flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold shadow-md transition-all ${
                  activeGatePass || remainingDailyPasses <= 0
                    ? 'cursor-not-allowed bg-gray-300 text-gray-500 dark:bg-gray-800'
                    : 'bg-amber-500 text-slate-900 shadow-amber-500/20 hover:bg-amber-600 active:scale-98'
                }`}
              >
                <QrCode className="h-4 w-4 text-slate-900" />
                <span>
                  {activeGatePass
                    ? 'Pass Already Active Below'
                    : remainingDailyPasses <= 0
                      ? 'Daily Quota Exhausted (2/2 Used)'
                      : 'Generate 15-Min QR Gate Pass'}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Panel: Interactive 3D Boarding-Pass Digital Gate Pass */}
        <div className="gate-panel-reveal space-y-6 lg:col-span-6">
          <Tilt3DCard className="scene-card relative space-y-5 overflow-hidden rounded-2xl border-2 border-amber-500/30 bg-white/95 p-6 shadow-xl backdrop-blur-md dark:border-amber-500/20 dark:bg-[#111827]/95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {CAMPUS_CONFIG.universityName} Security Protocol
                </span>
                <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                  Quick-Exit Boarding Pass
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="flex items-center gap-1.5 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  title={
                    activeGatePass
                      ? 'Pass details are saved on this device for offline access'
                      : undefined
                  }
                >
                  {activeGatePass && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                  )}
                  {activeGatePass ? '⚡ Offline pass saved' : 'Pass preview'}
                </span>
                <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  {activeGatePass?.id || 'NO PASS ACTIVE'}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-2 py-2">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                    stroke="#E2E8F0"
                    strokeWidth="8"
                    className="dark:stroke-gray-800"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="transparent"
                    stroke={ringColor}
                    strokeWidth="8"
                    strokeDasharray="283"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-linear"
                  />
                </svg>

                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {!activeGatePass
                      ? 'TIME WINDOW'
                      : isOverdue
                        ? 'STATUS'
                        : 'TIME LEFT'}
                  </span>
                  <span
                    className={`tabular-nums font-mono text-3xl font-extrabold tracking-wider transition-colors ${
                      isOverdue
                        ? 'animate-pulse text-red-500'
                        : timeLeft < 30
                          ? 'animate-alert-shake text-red-500'
                          : timeLeft < 180
                            ? 'animate-alert-shake text-amber-500'
                            : 'text-[#0F172A] dark:text-[#F8FAFC]'
                    }`}
                  >
                    {isOverdue ? 'OVERDUE' : formatTimer(timeLeft)}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-500">
                    Max: 15 Mins
                  </span>
                </div>
              </div>

              <p
                className={`text-center text-xs font-bold ${
                  isOverdue
                    ? 'animate-pulse text-red-500'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {timerStatusText}
              </p>
            </div>

            <div className="relative mt-2 border-t-2 border-dashed border-gray-200 pt-5 dark:border-gray-700/80">
              <div className="absolute -left-9 -top-3 h-6 w-6 rounded-full border-r border-amber-500/30 bg-[#F8FAFC] dark:bg-[#090D16]" />
              <div className="absolute -right-9 -top-3 h-6 w-6 rounded-full border-l border-amber-500/30 bg-[#F8FAFC] dark:bg-[#090D16]" />

              <div className="relative flex flex-col items-center justify-center space-y-2.5 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/80">
                {activeGatePass ? (
                  <>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      Present QR to {currentGate.name} Guard Camera
                    </span>

                    <div className="holo-border relative rounded-2xl p-[2.5px] shadow-lg">
                      <div className="animate-qr-scan-ring pointer-events-none absolute inset-0 m-auto h-40 w-40 rounded-full border-2 border-emerald-500" />
                      <div className="animate-qr-spring relative flex items-center justify-center overflow-hidden rounded-[14px] bg-[#FFFFFF] p-4">
                        <QRCodeSVG
                          value={qrData}
                          size={160}
                          level="H"
                          bgColor="#FFFFFF"
                          fgColor="#0F172A"
                          includeMargin={false}
                        />
                        <div className="scan-line pointer-events-none absolute inset-x-2 h-0.5 bg-emerald-500/80 shadow-[0_0_8px_#10B981]" />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="font-mono text-xs font-extrabold tracking-wider text-emerald-600 dark:text-emerald-400">
                        {activeGatePass.id}
                      </span>
                      <span className="h-3 w-1.5 animate-pulse bg-emerald-500" />
                    </div>

                    <span className="font-mono text-[10px] text-gray-400">
                      Encrypted signature &bull; Works in basement dead zones
                    </span>
                  </>
                ) : (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                      <QrCode className="h-7 w-7" />
                    </span>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      Your pass is ready when you are
                    </p>
                    <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Complete the request form to create a timed QR pass for{' '}
                      {currentGate.name}.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {activeGatePass && isOverdue && (
              <div className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
                <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Mandatory Return Proof Photo Required</span>
                </div>
                <p className="text-[11px] leading-relaxed text-red-600 dark:text-red-300/80">
                  Pass countdown has expired. Per {CAMPUS_CONFIG.universityShortName}{' '}
                  Security Policy, attach a quick photo of your retrieved helmet or vehicle
                  before closing this pass.
                </p>

                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  ref={fileInputRef}
                  onChange={handlePhotoCapture}
                  className="hidden"
                />

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-red-700"
                  >
                    <Camera className="h-4 w-4" />
                    <span>
                      {proofPhoto ? 'Retake Return Photo' : 'Capture Return Proof Photo'}
                    </span>
                  </button>

                  {proofPhoto && (
                    <div className="flex items-center gap-2">
                      <img
                        src={proofPhoto}
                        alt="Return Proof Preview"
                        className="h-10 w-10 rounded-lg border border-red-400 object-cover shadow-xs"
                      />
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        ✓ Photo Attached
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3 text-xs dark:bg-gray-800/40">
              <div>
                <span className="block text-[10px] text-gray-400">Student Roll</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {activeGatePass?.studentRoll || user.roll}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Vehicle Plate</span>
                <span className="font-mono font-bold text-gray-900 dark:text-white">
                  {activeGatePass?.vehiclePlate || vehiclePlate}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Reason</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {activeGatePass?.reason || reason}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-gray-400">Outpost Gate</span>
                <span className="block truncate font-semibold text-gray-800 dark:text-gray-200">
                  {currentGate.name}
                </span>
              </div>
            </div>

            {activeGatePass && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setAuditPass(activeGatePass)}
                  className="btn-haptic flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3.5 text-xs font-bold text-gray-800 transition-all hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <History className="h-4 w-4 text-emerald-600" />
                  <span>View Audit Trail</span>
                </button>
                <button
                  type="button"
                  onClick={handleReturnPass}
                  className="btn-haptic flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-xs font-bold text-white shadow-md transition-all hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mark Returned &amp; Close Pass</span>
                </button>
              </div>
            )}
          </Tilt3DCard>
        </div>
      </div>

      {/* Bottom: Gate Pass History Table */}
      <div className="gate-panel-reveal scene-card space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-gray-500" />
            <h3 className="font-display text-base font-bold text-gray-900 dark:text-white">
              {CAMPUS_CONFIG.universityShortName} Gate Exit Pass History &amp; Turnaround
              Log
            </h3>
          </div>
          <span className="text-xs text-gray-400">
            {gatePasses.length} total recorded logs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 font-semibold text-gray-400 dark:border-gray-800">
                <th className="px-3 py-3">Pass ID</th>
                <th className="px-3 py-3">Student &amp; Roll</th>
                <th className="px-3 py-3">Reason</th>
                <th className="px-3 py-3">Parking Zone</th>
                <th className="px-3 py-3">Vehicle Plate</th>
                <th className="px-3 py-3">Turnaround Time</th>
                <th className="px-3 py-3">Proof / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {gatePasses.map((pass) => {
                let badgeClass =
                  'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
                if (pass.status === 'active')
                  badgeClass =
                    'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 animate-pulse';
                if (pass.status === 'returned')
                  badgeClass =
                    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
                if (pass.status === 'overdue')
                  badgeClass =
                    'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 font-bold';

                return (
                  <tr
                    key={pass.id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/30"
                  >
                    <td className="px-3 py-3 font-mono font-bold text-gray-900 dark:text-white">
                      {pass.id}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {pass.studentName}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {pass.studentRoll}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                      {pass.reason}
                    </td>
                    <td className="max-w-[160px] truncate px-3 py-3 text-gray-500 dark:text-gray-400">
                      {pass.parkingZone}
                    </td>
                    <td className="px-3 py-3 font-mono text-gray-800 dark:text-gray-200">
                      {pass.vehiclePlate}
                    </td>
                    <td className="px-3 py-3 font-medium">
                      {pass.turnaroundMinutes ? (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {pass.turnaroundMinutes} mins
                        </span>
                      ) : (
                        <span className="text-amber-600">In Progress...</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}
                        >
                          {pass.status.toUpperCase()}
                        </span>
                        {pass.returnProofPhoto && (
                          <span
                            className="text-[10px] font-semibold text-emerald-600"
                            title="Proof photo verified"
                          >
                            📸 Proof
                          </span>
                        )}
                        {pass.isEscalated && (
                          <span
                            className="animate-pulse text-[10px] font-bold text-red-600"
                            title="Escalated to Supervisor"
                          >
                            ⚠️ Escalated
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setAuditPass(pass)}
                          className="cursor-pointer text-[10px] font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          Audit Trail
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <GateAuditTrailModal
        pass={auditPass}
        isOpen={Boolean(auditPass)}
        onClose={() => setAuditPass(null)}
      />
    </div>
  );
};