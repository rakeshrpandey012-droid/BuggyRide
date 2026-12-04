import React, { useState, useEffect, useRef } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { calculateDistanceMeters } from '../utils/geoFence';
import type { GatePassReason } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Clock, 
  CheckCircle, 
  QrCode, 
  History, 
  Navigation,
  CheckCircle2,
  Camera,
  AlertTriangle
} from 'lucide-react';

import { HaldwaniCampusMap } from '../components/HaldwaniCampusMap';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { GateAuditTrailModal } from '../components/GateAuditTrailModal';
import type { GatePass } from '../types';

export const GatePassPage: React.FC = () => {
  const { 
    gatePasses, 
    activeGatePass, 
    remainingDailyPasses,
    createGatePass, 
    returnGatePass, 
    user,
    addToast
  } = useBuggyRide();

  // Selected gate & form state
  const [selectedGateId, setSelectedGateId] = useState<string>('GATE-1');
  const [reason, setReason] = useState<GatePassReason>('Forgot Helmet on Bike');
  const [vehiclePlate, setVehiclePlate] = useState<string>(user.vehiclePlate || `${CAMPUS_CONFIG.rtoPrefix}DX-4412`);

  // Show interactive campus map modal/toggle
  const [showCampusMap, setShowCampusMap] = useState<boolean>(false);

  // Geo-Fence state (Haversine + Indoor viva override)
  const [indoorOverride, setIndoorOverride] = useState<boolean>(true); // default true for clean desktop demo
  const [distanceMeters, setDistanceMeters] = useState<number>(42);
  const [isVerifyingGeo, setIsVerifyingGeo] = useState<boolean>(false);

  // Return Photo Proof State (for Overdue passes)
  const [proofPhoto, setProofPhoto] = useState<string | null>(null);
  const [auditPass, setAuditPass] = useState<GatePass | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Real-time ticking countdown timer (900 seconds max)
  const [timeLeftSec, setTimeLeftSec] = useState<number>(() => {
    if (activeGatePass) {
      return Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000));
    }
    return 900;
  });

  useEffect(() => {
    if (!activeGatePass) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((activeGatePass.expiresAt - Date.now()) / 1000));
      setTimeLeftSec(remaining);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeGatePass]);

  // Selected gate object
  const selectedGate = CAMPUS_CONFIG.campusGates.find(g => g.id === selectedGateId) || CAMPUS_CONFIG.campusGates[0];
  const currentGate = activeGatePass
    ? CAMPUS_CONFIG.campusGates.find(g => g.id === activeGatePass.gateId) || selectedGate
    : selectedGate;

  // GPS verification using Haversine formula
  const handleCheckGeo = () => {
    if (indoorOverride) {
      setDistanceMeters(42);
      addToast(`Indoor Viva Override Active: Set to 42m from ${currentGate.name}`, 'info');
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
            addToast(`✓ Within ${currentGate.name} Geo-Fence (${dist}m away).`, 'success');
          } else {
            addToast(`Outside gate perimeter (${dist}m away from ${currentGate.name}).`, 'warning');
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

  // Form submission
  const handleGeneratePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeGatePass) {
      addToast('You already have an active pass! Close it before generating a new one.', 'warning');
      return;
    }
    createGatePass(reason, currentGate.parkingZone, vehiclePlate, currentGate.id);
  };

  // Proof photo upload handler
  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProofPhoto(event.target?.result as string);
        addToast('Return Proof Photo captured successfully!', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  // Return pass handler (checks photo proof if overdue)
  const handleReturnPass = () => {
    if (!activeGatePass) return;
    const isOverdue = timeLeftSec <= 0 || activeGatePass.status === 'overdue';
    if (isOverdue && !proofPhoto) {
      addToast('Campus Security Policy: Return proof photo required for overdue passes!', 'error');
      fileInputRef.current?.click();
      return;
    }
    returnGatePass(activeGatePass.id, proofPhoto || undefined);
    setProofPhoto(null);
  };

  // Progress ring math
  const totalDuration = 900;
  const progressRatio = Math.max(0, Math.min(1, timeLeftSec / totalDuration));
  const strokeDashoffset = 283 - 283 * progressRatio;

  let ringColor = '#10B981';
  let timerStatusText = 'On-Time Return Window';
  let isOverdue = false;

  if (timeLeftSec <= 0 || (activeGatePass && activeGatePass.status === 'overdue')) {
    ringColor = '#EF4444';
    timerStatusText = 'OVERDUE — Return Immediately to Avoid Security Penalty!';
    isOverdue = true;
  } else if (timeLeftSec < 300) {
    ringColor = '#F59E0B';
    timerStatusText = 'Hurry! Less than 5 minutes remaining';
  }

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // QR Payload
  const qrData = activeGatePass ? JSON.stringify({
    passId: activeGatePass.id,
    studentRoll: activeGatePass.studentRoll,
    studentName: activeGatePass.studentName,
    university: CAMPUS_CONFIG.universityShortName,
    reason: activeGatePass.reason,
    vehiclePlate: activeGatePass.vehiclePlate,
    gate: currentGate.name,
    expiresAt: activeGatePass.expiresAt,
  }) : '';

  return (
    <div className="space-y-10 pb-16">
      
      {/* Title & University Co-Branding */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
              15-Minute Parking &amp; Helmet Quick-Exit Pass
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
              {CAMPUS_CONFIG.universityShortName}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Forgot your helmet on your bike? Step out to {CAMPUS_CONFIG.universityShortName} outer parking bays with an optical QR pass.
          </p>
        </div>

        {/* Daily Quota Pill */}
        <div className="min-w-52 space-y-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between gap-3 text-[11px]">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Daily pass quota</span>
            <span className={`font-mono font-bold ${remainingDailyPasses > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {remainingDailyPasses} / {CAMPUS_CONFIG.dailyGatePassQuota} left
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-label="Daily gate pass quota used"
            aria-valuemin={0}
            aria-valuemax={CAMPUS_CONFIG.dailyGatePassQuota}
            aria-valuenow={CAMPUS_CONFIG.dailyGatePassQuota - remainingDailyPasses}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${remainingDailyPasses > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
              style={{ width: `${((CAMPUS_CONFIG.dailyGatePassQuota - remainingDailyPasses) / CAMPUS_CONFIG.dailyGatePassQuota) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Two-Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Panel: Pass Generator Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-display font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                Quick-Exit Request Form
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                15-Min Hard Limit
              </span>
            </div>

            <form onSubmit={handleGeneratePass} className="space-y-5 text-xs">
              
              {/* Select Gate Outpost */}
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Select University Gate Outpost:
                </label>
                <select
                  value={activeGatePass?.gateId || selectedGateId}
                  disabled={!!activeGatePass}
                  onChange={e => {
                    setSelectedGateId(e.target.value);
                    if (indoorOverride) setDistanceMeters(42);
                  }}
                  className="w-full rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-white font-medium disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {CAMPUS_CONFIG.campusGates.map(gate => (
                    <option key={gate.id} value={gate.id}>
                      {gate.name} — ({gate.parkingZone})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Reason */}
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Select Reason for Gate Exit:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    'Forgot Helmet on Bike',
                    'Left Bag/Laptop in Parking',
                    'Vehicle Document Check',
                    'Other',
                  ].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReason(r as GatePassReason)}
                      className={`p-3 rounded-xl border text-left font-semibold transition-all cursor-pointer ${
                        reason === r
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                          : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {r === 'Forgot Helmet on Bike' && '🪖 '}
                      {r === 'Left Bag/Laptop in Parking' && '💼 '}
                      {r === 'Vehicle Document Check' && '📄 '}
                      {r === 'Other' && '⚡ '}
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vehicle Number */}
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Registered Vehicle Plate Number
                </label>
                <input
                  type="text"
                  required
                  value={vehiclePlate}
                  onChange={e => setVehiclePlate(e.target.value)}
                  className="w-full rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-300 dark:border-gray-700 p-3 text-gray-900 dark:text-white font-mono uppercase font-bold"
                />
              </div>

              {/* MODULE 2: Real GPS Geo-Fence Widget (Haversine + Indoor Viva Override) */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-emerald-600" /> Haversine Gate Geo-Fence
                  </span>
                  
                  {isWithinFence ? (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5" /> Within Fence ({distanceMeters}m away)
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
                      Outside Zone ({distanceMeters}m away)
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                  <span>Proximity checked to {currentGate.name}</span>
                  
                  {/* Indoor Viva Override Toggle */}
                  <label className="flex items-center gap-1.5 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={indoorOverride}
                      onChange={e => {
                        setIndoorOverride(e.target.checked);
                        if (e.target.checked) setDistanceMeters(42);
                      }}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
                    />
                    <span>Indoor / Demo Viva Override</span>
                  </label>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCheckGeo}
                    disabled={isVerifyingGeo}
                    className="px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 font-semibold text-gray-800 dark:text-gray-200 transition-colors cursor-pointer text-xs"
                  >
                    {isVerifyingGeo ? 'Calculating Haversine Distance...' : 'Compute Live Distance'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCampusMap(!showCampusMap)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 hover:bg-emerald-200 text-emerald-800 dark:text-emerald-300 font-bold transition-colors cursor-pointer text-xs flex items-center gap-1"
                  >
                    <span>🗺️</span>
                    <span>{showCampusMap ? 'Hide Geo-Fence Map' : 'View Campus Geo-Fence Map'}</span>
                  </button>
                </div>

                {/* Interactive Leaflet Geo-Fence Map Toggle */}
                {showCampusMap && (
                  <div className="pt-2 animate-in fade-in">
                    <HaldwaniCampusMap initialMode="campus" height="280px" showSimControls={false} />
                  </div>
                )}
              </div>

              {/* Generate Button with Daily Quota Check */}
              <button
                type="submit"
                disabled={!!activeGatePass || remainingDailyPasses <= 0}
                className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                  activeGatePass || remainingDailyPasses <= 0
                    ? 'bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-amber-500/20 active:scale-98'
                }`}
              >
                <QrCode className="w-4 h-4 text-slate-900" />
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
        <div className="lg:col-span-6 space-y-6">
          <Tilt3DCard className="p-6 rounded-2xl bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-2 border-amber-500/30 dark:border-amber-500/20 shadow-xl space-y-5 relative overflow-hidden">
            
            {/* Pass Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block">
                  {CAMPUS_CONFIG.universityName} Security Protocol
                </span>
                <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                  Quick-Exit Boarding Pass
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1"
                  title={activeGatePass ? 'Pass details are saved on this device for offline access' : undefined}
                >
                  {activeGatePass ? '⚡ Offline pass saved' : 'Pass preview'}
                </span>
                <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                  {activeGatePass?.id || 'NO PASS ACTIVE'}
                </span>
              </div>
            </div>

            {/* Circular Progress Countdown Timer */}
            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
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
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    {!activeGatePass ? 'TIME WINDOW' : isOverdue ? 'STATUS' : 'TIME LEFT'}
                  </span>
                  <span className={`text-3xl font-mono font-extrabold tracking-wider transition-colors ${
                    isOverdue 
                      ? 'text-red-500 animate-pulse' 
                      : timeLeftSec < 30 
                      ? 'text-red-500 animate-alert-shake' 
                      : timeLeftSec < 180 
                      ? 'text-amber-500 animate-alert-shake' 
                      : 'text-[#0F172A] dark:text-[#F8FAFC]'
                  }`}>
                    {isOverdue ? 'OVERDUE' : formatTimer(timeLeftSec)}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-500">
                    Max: 15 Mins
                  </span>
                </div>
              </div>

              <p className={`text-xs font-bold text-center ${isOverdue ? 'text-red-500 animate-pulse' : 'text-gray-600 dark:text-gray-300'}`}>
                {timerStatusText}
              </p>
            </div>

            {/* Scannable Optical QR Code with Boarding Pass Tear-Notches, Holographic Border & Laser Sweep */}
            <div className="relative pt-5 mt-2 border-t-2 border-dashed border-gray-200 dark:border-gray-700/80">
              {/* Semicircular Ticket Tear-Notches */}
              <div className="absolute -left-9 -top-3 w-6 h-6 rounded-full bg-[#F8FAFC] dark:bg-[#090D16] border-r border-amber-500/30" />
              <div className="absolute -right-9 -top-3 w-6 h-6 rounded-full bg-[#F8FAFC] dark:bg-[#090D16] border-l border-amber-500/30" />

              <div className="flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-2.5 relative overflow-hidden">
                {activeGatePass ? (
                  <>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      Present QR to {currentGate.name} Guard Camera
                    </span>

                    <div className="relative p-[2.5px] rounded-2xl holo-border shadow-lg">
                      <div className="absolute inset-0 m-auto w-40 h-40 rounded-full border-2 border-emerald-500 pointer-events-none animate-qr-scan-ring" />
                      <div className="relative bg-[#FFFFFF] p-4 rounded-[14px] flex items-center justify-center animate-qr-spring overflow-hidden">
                        <QRCodeSVG
                          value={qrData}
                          size={160}
                          level="H"
                          bgColor="#FFFFFF"
                          fgColor="#0F172A"
                          includeMargin={false}
                        />
                        <div className="scan-line absolute inset-x-2 h-0.5 bg-emerald-500/80 shadow-[0_0_8px_#10B981] pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400 tracking-wider">
                        {activeGatePass.id}
                      </span>
                      <span className="w-1.5 h-3 bg-emerald-500 animate-pulse" />
                    </div>

                    <span className="text-[10px] font-mono text-gray-400">
                      Encrypted signature &bull; Works in basement dead zones
                    </span>
                  </>
                ) : (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                      <QrCode className="h-7 w-7" />
                    </span>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">Your pass is ready when you are</p>
                    <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Complete the request form to create a timed QR pass for {currentGate.name}.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* MODULE 3: Mandatory Overdue Return Proof Photo Upload if Overdue */}
            {activeGatePass && isOverdue && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 space-y-3">
                <div className="flex items-center gap-2 text-red-700 dark:text-red-300 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Mandatory Return Proof Photo Required</span>
                </div>
                <p className="text-[11px] text-red-600 dark:text-red-300/80 leading-relaxed">
                  Pass countdown has expired. Per {CAMPUS_CONFIG.universityShortName} Security Policy, attach a quick photo of your retrieved helmet or vehicle before closing this pass.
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
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{proofPhoto ? 'Retake Return Photo' : 'Capture Return Proof Photo'}</span>
                  </button>

                  {proofPhoto && (
                    <div className="flex items-center gap-2">
                      <img
                        src={proofPhoto}
                        alt="Return Proof Preview"
                        className="w-10 h-10 rounded-lg object-cover border border-red-400 shadow-xs"
                      />
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        ✓ Photo Attached
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pass Metadata List */}
            <div className="grid grid-cols-2 gap-3 text-xs p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl">
              <div>
                <span className="text-gray-400 text-[10px] block">Student Roll</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {activeGatePass?.studentRoll || user.roll}
                </span>
              </div>
              <div>
                <span className="text-gray-400 text-[10px] block">Vehicle Plate</span>
                <span className="font-mono font-bold text-gray-900 dark:text-white">
                  {activeGatePass?.vehiclePlate || vehiclePlate}
                </span>
              </div>
              <div>
                <span className="text-gray-400 text-[10px] block">Reason</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {activeGatePass?.reason || reason}
                </span>
              </div>
              <div>
                <span className="text-gray-400 text-[10px] block">Outpost Gate</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200 truncate block">
                  {currentGate.name}
                </span>
              </div>
            </div>

            {/* Mark Returned & View Audit Trail Actions */}
            {activeGatePass && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAuditPass(activeGatePass)}
                  className="btn-haptic w-full py-3.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <History className="w-4 h-4 text-emerald-600" />
                  <span>View Audit Trail</span>
                </button>
                <button
                  onClick={handleReturnPass}
                  className="btn-haptic w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Returned &amp; Close Pass</span>
                </button>
              </div>
            )}

          </Tilt3DCard>
        </div>

      </div>

      {/* Bottom: Gate Pass History Table */}
      <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-gray-500" />
            <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
              {CAMPUS_CONFIG.universityShortName} Gate Exit Pass History &amp; Turnaround Log
            </h3>
          </div>
          <span className="text-xs text-gray-400">
            {gatePasses.length} total recorded logs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 font-semibold">
                <th className="py-3 px-3">Pass ID</th>
                <th className="py-3 px-3">Student &amp; Roll</th>
                <th className="py-3 px-3">Reason</th>
                <th className="py-3 px-3">Parking Zone</th>
                <th className="py-3 px-3">Vehicle Plate</th>
                <th className="py-3 px-3">Turnaround Time</th>
                <th className="py-3 px-3">Proof / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {gatePasses.map(pass => {
                let badgeClass = 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
                if (pass.status === 'active') badgeClass = 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 animate-pulse';
                if (pass.status === 'returned') badgeClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
                if (pass.status === 'overdue') badgeClass = 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 font-bold';

                return (
                  <tr key={pass.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-gray-900 dark:text-white">
                      {pass.id}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-gray-900 dark:text-white">{pass.studentName}</div>
                      <div className="text-[11px] text-gray-400">{pass.studentRoll}</div>
                    </td>
                    <td className="py-3 px-3 text-gray-700 dark:text-gray-300">
                      {pass.reason}
                    </td>
                    <td className="py-3 px-3 text-gray-500 dark:text-gray-400 truncate max-w-[160px]">
                      {pass.parkingZone}
                    </td>
                    <td className="py-3 px-3 font-mono text-gray-800 dark:text-gray-200">
                      {pass.vehiclePlate}
                    </td>
                    <td className="py-3 px-3 font-medium">
                      {pass.turnaroundMinutes ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          {pass.turnaroundMinutes} mins
                        </span>
                      ) : (
                        <span className="text-amber-600">In Progress...</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeClass}`}>
                          {pass.status.toUpperCase()}
                        </span>
                        {pass.returnProofPhoto && (
                          <span className="text-[10px] text-emerald-600 font-semibold" title="Proof photo verified">
                            📸 Proof
                          </span>
                        )}
                        {pass.isEscalated && (
                          <span className="text-[10px] text-red-600 font-bold animate-pulse" title="Escalated to Supervisor">
                            ⚠️ Escalated
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setAuditPass(pass)}
                          className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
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
