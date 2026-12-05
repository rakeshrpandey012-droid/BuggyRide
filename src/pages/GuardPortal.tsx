import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import type { GatePass } from '../types';
import { GateAuditTrailModal } from '../components/GateAuditTrailModal';
import { isDemoModeEnabled } from '../utils/demoMode';
import {
  Camera,
  Search,
  CheckCircle,
  AlertTriangle,
  QrCode,
  Radio,
  FileCheck2,
  ShieldAlert,
  Cloud,
  HardDrive,
  History,
  Lock,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const GuardPortal: React.FC = () => {
  const {
    user,
    isAuthenticated,
    setActiveTab,
    loginUser,
    gatePasses,
    approveGateExit,
    confirmGuardReturn,
    isCloudLive,
    isSupabaseConfigured,
    addToast,
  } = useBuggyRide();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const authToastShownRef = useRef(false);

  const isGuardAuthorized =
    isAuthenticated && (user.role === 'guard' || user.role === 'admin');
  const isLocalHost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const canUseDemoGuard = isDemoModeEnabled() || !isSupabaseConfigured || isLocalHost;

  useEffect(() => {
    if (!isGuardAuthorized && !authToastShownRef.current) {
      authToastShownRef.current = true;
      addToast('Gate Security authentication required to access Guard Portal.', 'warning');
    } else if (isGuardAuthorized) {
      authToastShownRef.current = false;
    }
  }, [isGuardAuthorized, addToast]);

  useEffect(() => {
    if (!isGuardAuthorized) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.guard-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.guard-panel-reveal', {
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
  }, [isGuardAuthorized]);

  const [lookupQuery, setLookupQuery] = useState<string>('');
  const [scannedPassId, setScannedPassId] = useState<string | null>(null);
  const [auditPass, setAuditPass] = useState<GatePass | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const activeExits = gatePasses.filter(
    (p) => p.status === 'active' || p.status === 'overdue'
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (activeExits.length === 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeExits.length]);

  const scannedPass = scannedPassId
    ? gatePasses.find((p) => p.id === scannedPassId) || null
    : null;
  const overduePasses = activeExits.filter(
    (p) => p.status === 'overdue' || now > p.expiresAt
  );
  const escalatedPasses = gatePasses.filter((p) => p.isEscalated);
  const completedLogs = gatePasses.filter((p) => p.status === 'returned');

  const handleLookup = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!lookupQuery.trim()) return;

    const query = lookupQuery.trim().toLowerCase();
    const found = gatePasses.find(
      (p) =>
        p.id.toLowerCase() === query ||
        p.studentRoll.toLowerCase() === query ||
        p.vehiclePlate.toLowerCase().includes(query)
    );

    if (found) {
      setScannedPassId(found.id);
      addToast(`Pass ${found.id} found for student ${found.studentName}`, 'success');
    } else {
      setScannedPassId(null);
      addToast(`No gate pass found matching "${lookupQuery}"`, 'warning');
    }
  };

  const handleSimulateScan = () => {
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
      const latest = activeExits[0] || gatePasses[0];
      if (latest) {
        setScannedPassId(latest.id);
        setLookupQuery(latest.id);
        addToast(`Optical QR Scanned: Verified Pass ${latest.id}`, 'success');
      } else {
        addToast('No passes currently in system to scan.', 'info');
      }
    }, 800);
  };

  if (!isGuardAuthorized) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl border border-amber-300/60 bg-white/95 p-8 text-center shadow-xl dark:border-amber-800/60 dark:bg-[#111827]/95">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Lock className="h-7 w-7" />
        </div>
        <h1 className="font-display text-xl font-extrabold text-gray-900 dark:text-white">
          Gate Security Access Required
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          The Tactical Gate Monitor is restricted to authenticated campus security
          personnel (<code className="font-mono">role: guard</code> or{' '}
          <code className="font-mono">admin</code>).
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          {canUseDemoGuard && (
            <button
              type="button"
              onClick={() => {
                loginUser({
                  name: 'Officer GD-09',
                  roll: 'GUARD-GATE1',
                  role: 'guard',
                  department: 'Gate 1 Security Warden',
                  email: 'security.gate1@amrapali.ac.in',
                });
                addToast('Switched to Demo Guard Access (Officer GD-09).', 'success');
              }}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
            >
              Switch to Demo Guard Access
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('auth')}
            className="cursor-pointer rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700"
          >
            Sign In as Gate Security
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="space-y-8 pb-16">
      {/* Tactical Guard Story Header */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-red-500/25 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.3)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-red-500/15 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="guard-hero-stagger flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-red-950/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-red-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
                <span>05 // TACTICAL GATE MONITOR</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${
                  isCloudLive
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCloudLive ? 'animate-ping bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {isCloudLive ? (
                  <Cloud className="h-3 w-3" />
                ) : (
                  <HardDrive className="h-3 w-3" />
                )}
                {isCloudLive ? 'Cloud DB Live' : 'Offline Fallback'}
              </span>
            </div>
            <h1 className="guard-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {CAMPUS_CONFIG.universityShortName} Gate Security Guard Portal
            </h1>
            <p className="guard-hero-stagger text-xs text-slate-300 sm:text-sm">
              Station: Main Gate 1 Barrier &bull; Guard ID: GD-09 (Head Warden Staff)
              &bull; Institutional Anti-Abuse Mode
            </p>
          </div>

          <div className="guard-hero-stagger grid grid-cols-3 gap-2 sm:gap-3">
            <div
              className="stagger-item rounded-2xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-right backdrop-blur-md"
              style={{ '--stagger': 0 } as React.CSSProperties}
            >
              <span className="block text-[10px] font-semibold uppercase text-gray-400">
                Active Outside
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-amber-400 transition-all sm:text-xl">
                {activeExits.length}
              </span>
            </div>

            <div
              className="stagger-item rounded-2xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-right backdrop-blur-md"
              style={{ '--stagger': 1 } as React.CSSProperties}
            >
              <span className="block text-[10px] font-semibold uppercase text-gray-400">
                Returned
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-emerald-400 transition-all sm:text-xl">
                {completedLogs.length}
              </span>
            </div>

            <div
              className="stagger-item rounded-2xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-right backdrop-blur-md"
              style={{ '--stagger': 2 } as React.CSSProperties}
            >
              <span className="block text-[10px] font-semibold uppercase text-gray-400">
                Overdue
              </span>
              <span
                className={`font-mono text-lg font-bold tabular-nums sm:text-xl ${
                  overduePasses.length > 0 || escalatedPasses.length > 0
                    ? 'animate-pulse text-red-400'
                    : 'text-emerald-400'
                }`}
              >
                {overduePasses.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Supervisor Escalation Alert Banner */}
      {escalatedPasses.length > 0 && (
        <div className="flex animate-pulse items-center justify-between gap-3 rounded-2xl bg-red-600 p-4 text-white shadow-xl">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 shrink-0 animate-bounce text-white" />
            <div>
              <h3 className="text-sm font-bold">
                ⚠️ SUPERVISOR ESCALATION: {escalatedPasses.length} Pass(es) Exceeded 30
                Minutes!
              </h3>
              <p className="text-xs text-red-100">
                Institutional protocol automatically notified Chief Security Supervisor &amp;
                Proctorial Board for student roll(s):{' '}
                {escalatedPasses.map((p) => p.studentRoll).join(', ')}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Scanner Simulator & Lookup */}
        <div className="guard-panel-reveal space-y-6 lg:col-span-5">
          <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 p-6 shadow-sm backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-gray-900 dark:text-white">
                <Camera className="h-5 w-5 text-emerald-600" />
                Optical QR Scanner Simulator
              </h2>
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Camera Active
              </span>
            </div>

            <div className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-800 bg-[#090D16] p-6 text-center">
              <div className="absolute left-3 top-3 h-5 w-5 animate-pulse border-l-2 border-t-2 border-emerald-400" />
              <div className="absolute right-3 top-3 h-5 w-5 animate-pulse border-r-2 border-t-2 border-emerald-400" />
              <div className="absolute bottom-3 left-3 h-5 w-5 animate-pulse border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute bottom-3 right-3 h-5 w-5 animate-pulse border-b-2 border-r-2 border-emerald-400" />

              <div className="scan-line pointer-events-none absolute inset-x-4 h-0.5 bg-emerald-400 opacity-80 shadow-[0_0_12px_#10B981]" />

              <div className="z-10 space-y-2">
                <QrCode
                  className={`mx-auto h-12 w-12 text-emerald-500 transition-transform ${
                    isScanning ? 'scale-125 animate-spin' : ''
                  }`}
                />
                <p className="text-xs font-semibold text-gray-300">
                  Align Student Pass QR inside viewfinder
                </p>
                <p className="text-[10px] text-gray-500">
                  Optical scanner active &bull; Works with offline cached QR
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateScan}
                disabled={isScanning}
                className="btn-haptic z-10 mt-3 cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md transition-all hover:bg-emerald-700"
              >
                {isScanning
                  ? 'Processing Optical Signature...'
                  : 'Simulate Scan Latest Active Pass'}
              </button>
            </div>

            <form onSubmit={handleLookup} className="space-y-2">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                Manual Pass ID or Student Roll Lookup
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Enter GP-8492 or 21151042..."
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 py-2 pl-9 pr-3 font-mono text-xs uppercase text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800 dark:bg-slate-800"
                >
                  Verify
                </button>
              </div>
            </form>

            {scannedPass && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs font-bold text-gray-900 dark:text-white">
                      Pass Verified: {scannedPass.id}
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      scannedPass.status === 'returned'
                        ? 'bg-emerald-100 text-emerald-800'
                        : scannedPass.status === 'overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {scannedPass.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                  <div>
                    <span className="block text-gray-400">Student:</span>
                    <strong className="text-gray-900 dark:text-white">
                      {scannedPass.studentName}
                    </strong>{' '}
                    ({scannedPass.studentRoll})
                  </div>
                  <div>
                    <span className="block text-gray-400">Vehicle:</span>
                    <strong className="font-mono text-gray-900 dark:text-white">
                      {scannedPass.vehiclePlate}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-gray-400">Reason:</span>
                    <span>{scannedPass.reason}</span>
                  </div>
                  <div>
                    <span className="block text-gray-400">Zone:</span>
                    <span>{scannedPass.parkingZone}</span>
                  </div>
                </div>

                {scannedPass.returnProofPhoto && (
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-900">
                    <img
                      src={scannedPass.returnProofPhoto}
                      alt="Student Proof"
                      className="h-12 w-12 rounded border object-cover"
                    />
                    <div className="text-[10px]">
                      <span className="block font-bold text-emerald-600">
                        ✓ Return Proof Photo Captured
                      </span>
                      <span className="text-gray-400">Inspected by Guard</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => approveGateExit(scannedPass.id)}
                    className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-indigo-700"
                  >
                    Approve Exit
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmGuardReturn(scannedPass.id)}
                    className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                  >
                    Confirm Returned
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Monitor & Completed Logs */}
        <div className="guard-panel-reveal space-y-6 lg:col-span-7">
          <div className="scene-card space-y-5 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <div>
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-gray-900 dark:text-white">
                  <Radio className="h-5 w-5 animate-pulse text-amber-500" />
                  Live Students Outside Gate (Retrieving Helmets / Bags)
                </h2>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Real-time synchronized countdown timers. Overdue passes past 30 mins
                  trigger Chief Warden escalation.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-gray-500">
                {activeExits.length} outside
              </span>
            </div>

            {activeExits.length === 0 ? (
              <div className="space-y-2 py-12 text-center">
                <CheckCircle className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  All Students Accounted For
                </p>
                <p className="text-xs text-gray-500">
                  No active quick exits currently outside campus gates.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeExits.map((pass, pIdx) => {
                  const isOverdue = pass.status === 'overdue' || now > pass.expiresAt;
                  const secondsLeft = Math.max(
                    0,
                    Math.floor((pass.expiresAt - now) / 1000)
                  );
                  const mins = Math.floor(secondsLeft / 60);
                  const secs = secondsLeft % 60;
                  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs
                    .toString()
                    .padStart(2, '0')}`;

                  return (
                    <div
                      key={pass.id}
                      className={`animate-row-slide-in rounded-xl border p-4 transition-all ${
                        pass.isEscalated
                          ? 'border-red-500 bg-red-100/50 ring-2 ring-red-500 dark:bg-red-950/60'
                          : isOverdue
                            ? 'animate-overdue-flash border-red-400 dark:border-red-800'
                            : 'border-amber-200 bg-amber-50/40 dark:border-amber-900/40 dark:bg-amber-950/20'
                      }`}
                      style={{
                        animationDelay: `${pIdx * 60}ms`,
                      }}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                              {pass.id}
                            </span>
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                              {pass.studentName} ({pass.studentRoll})
                            </span>
                            {pass.isEscalated && (
                              <span className="animate-pulse rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                ⚠️ Supervisor Escalated
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Reason: <strong>{pass.reason}</strong> &bull;{' '}
                            {pass.parkingZone}
                          </p>
                          <p className="font-mono text-[11px] text-gray-500">
                            Plate: {pass.vehiclePlate} &bull; Tel: {pass.studentPhone}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="text-xs font-medium text-gray-500">
                            Time Remaining
                          </div>
                          <div
                            className={`font-mono text-2xl font-extrabold ${
                              isOverdue
                                ? 'animate-pulse text-red-600 dark:text-red-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {isOverdue ? 'OVERDUE' : timeFormatted}
                          </div>
                          {isOverdue && (
                            <span className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase text-red-600">
                              <AlertTriangle className="h-3 w-3" /> Exceeded 15 Mins
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200/60 pt-3 text-xs dark:border-gray-800">
                        <span className="text-[11px] text-gray-500">
                          Approved exit:{' '}
                          {pass.exitApprovedAt
                            ? new Date(pass.exitApprovedAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Pending'}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setAuditPass(pass)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            <History className="h-3.5 w-3.5" />
                            <span>View Audit Trail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => approveGateExit(pass.id)}
                            className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                          >
                            Re-stamp Exit
                          </button>
                          <button
                            type="button"
                            onClick={() => confirmGuardReturn(pass.id)}
                            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                          >
                            Confirm Returned &amp; Close Pass
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="scene-card space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm dark:border-[#1F2937] dark:bg-[#111827]">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-gray-900 dark:text-white">
              <FileCheck2 className="h-4 w-4 text-emerald-600" />
              Completed Guard Exit Logs (Today)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-400 dark:border-gray-800">
                    <th className="px-3 py-2.5">Pass ID</th>
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-3 py-2.5">Reason</th>
                    <th className="px-3 py-2.5">Turnaround</th>
                    <th className="px-3 py-2.5">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {completedLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    >
                      <td className="px-3 py-2.5 font-mono font-bold text-gray-900 dark:text-white">
                        {log.id}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-gray-800 dark:text-gray-200">
                        {log.studentName} ({log.studentRoll})
                      </td>
                      <td className="px-3 py-2.5 text-gray-600 dark:text-gray-400">
                        {log.reason}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">
                        {log.turnaroundMinutes || 8} mins
                      </td>
                      <td className="flex items-center gap-1 px-3 py-2.5 font-semibold text-emerald-600">
                        <CheckCircle className="h-3.5 w-3.5" /> Guard Cleared
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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