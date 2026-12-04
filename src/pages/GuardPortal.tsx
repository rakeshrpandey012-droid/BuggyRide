import React, { useEffect, useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import type { GatePass } from '../types';
import { GateAuditTrailModal } from '../components/GateAuditTrailModal'; 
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
} from 'lucide-react';

export const GuardPortal: React.FC = () => {
  const { 
    gatePasses, 
    approveGateExit, 
    confirmGuardReturn, 
    isCloudLive,
    addToast 
  } = useBuggyRide();

  // Search / Lookup input
  const [lookupQuery, setLookupQuery] = useState<string>('');
  const [scannedPass, setScannedPass] = useState<GatePass | null>(null);
  const [auditPass, setAuditPass] = useState<GatePass | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Active outside students
  const activeExits = gatePasses.filter(p => p.status === 'active' || p.status === 'overdue');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (activeExits.length === 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeExits.length]);

  // Escalated & overdue passes
  const overduePasses = activeExits.filter(p => p.status === 'overdue' || now > p.expiresAt);
  const escalatedPasses = gatePasses.filter(p => p.isEscalated);

  // Completed logs
  const completedLogs = gatePasses.filter(p => p.status === 'returned');

  // Manual lookup handler
  const handleLookup = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!lookupQuery.trim()) return;

    const query = lookupQuery.trim().toLowerCase();
    const found = gatePasses.find(
      p => p.id.toLowerCase() === query || p.studentRoll.toLowerCase() === query || p.vehiclePlate.toLowerCase().includes(query)
    );

    if (found) {
      setScannedPass(found);
      addToast(`Pass ${found.id} found for student ${found.studentName}`, 'success');
    } else {
      addToast(`No gate pass found matching "${lookupQuery}"`, 'warning');
    }
  };

  // Simulate scanning the latest active pass
  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const latest = activeExits[0] || gatePasses[0];
      if (latest) {
        setScannedPass(latest);
        setLookupQuery(latest.id);
        addToast(`Optical QR Scanned: Verified Pass ${latest.id}`, 'success');
      } else {
        addToast('No passes currently in system to scan.', 'info');
      }
    }, 800);
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Tactical Guard Header with Airport-Style Departure Board Live Indicator */}
      <div className="p-6 rounded-2xl bg-[#0F172A] text-white border border-[#1E293B] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="text-[10px] font-mono font-bold tracking-widest text-red-400 uppercase bg-red-950/60 px-2 py-0.5 rounded border border-red-800/60">
              LIVE AIRPORT QUEUE
            </span>
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
              • Tactical Gate Monitor
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold ${
              isCloudLive
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isCloudLive ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
              {isCloudLive ? <Cloud className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
              {isCloudLive ? 'Cloud DB Live' : 'Offline Fallback'}
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-white">
            {CAMPUS_CONFIG.universityShortName} Gate Security Guard Portal
          </h1>
          <p className="text-xs text-gray-400">
            Station: Main Gate 1 Barrier &bull; Guard ID: GD-09 (Head Warden Staff) &bull; Institutional Anti-Abuse Mode
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="stagger-item px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-right" style={{ '--stagger': 0 } as React.CSSProperties}>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">Active Outside</span>
            <span className="text-lg sm:text-xl font-mono font-bold text-amber-400 tabular-nums transition-all">
              {activeExits.length}
            </span>
          </div>

          <div className="stagger-item px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-right" style={{ '--stagger': 1 } as React.CSSProperties}>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">Returned</span>
            <span className="text-lg sm:text-xl font-mono font-bold text-emerald-400 tabular-nums transition-all">
              {completedLogs.length}
            </span>
          </div>

          <div className="stagger-item px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-right" style={{ '--stagger': 2 } as React.CSSProperties}>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">Overdue</span>
            <span className={`text-lg sm:text-xl font-mono font-bold tabular-nums ${overduePasses.length > 0 || escalatedPasses.length > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
              {overduePasses.length}
            </span>
          </div>
        </div>
      </div>

      {/* MODULE 3: Supervisor Escalation Alert Banner if Active */}
      {escalatedPasses.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-600 text-white shadow-xl flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-white shrink-0 animate-bounce" />
            <div>
              <h3 className="font-bold text-sm">
                ⚠️ SUPERVISOR ESCALATION: {escalatedPasses.length} Pass(es) Exceeded 30 Minutes!
              </h3>
              <p className="text-xs text-red-100">
                Institutional protocol automatically notified Chief Security Supervisor &amp; Proctorial Board for student roll(s): {escalatedPasses.map(p => p.studentRoll).join(', ')}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Left Scanner Simulator vs Right Live Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Interactive QR Scanner Simulator & Lookup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-600" />
                Optical QR Scanner Simulator
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                Camera Active
              </span>
            </div>

            {/* Viewfinder Box */}
            <div className="relative aspect-video rounded-xl bg-[#090D16] border border-gray-800 flex flex-col items-center justify-center p-6 text-center overflow-hidden group">
              <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-emerald-400 animate-pulse"></div>
              <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-emerald-400 animate-pulse"></div>
              <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-emerald-400 animate-pulse"></div>
              <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-emerald-400 animate-pulse"></div>

              <div className="scan-line absolute inset-x-4 h-0.5 bg-emerald-400 shadow-[0_0_12px_#10B981] pointer-events-none opacity-80"></div>

              <div className="space-y-2 z-10">
                <QrCode className={`w-12 h-12 text-emerald-500 mx-auto transition-transform ${isScanning ? 'scale-125 animate-spin' : ''}`} />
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
                className="btn-haptic mt-3 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer z-10"
              >
                {isScanning ? 'Processing Optical Signature...' : 'Simulate Scan Latest Active Pass'}
              </button>
            </div>

            {/* Manual Lookup */}
            <form onSubmit={handleLookup} className="space-y-2">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                Manual Pass ID or Student Roll Lookup
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={e => setLookupQuery(e.target.value)}
                    placeholder="Enter GP-8492 or 21151042..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white font-mono uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Verify
                </button>
              </div>
            </form>

            {/* Verified Pass Preview Card */}
            {scannedPass && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span className="font-bold text-xs text-gray-900 dark:text-white">
                      Pass Verified: {scannedPass.id}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    scannedPass.status === 'returned'
                      ? 'bg-emerald-100 text-emerald-800'
                      : scannedPass.status === 'overdue'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {scannedPass.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                  <div>
                    <span className="text-gray-400 block">Student:</span>
                    <strong className="text-gray-900 dark:text-white">{scannedPass.studentName}</strong> ({scannedPass.studentRoll})
                  </div>
                  <div>
                    <span className="text-gray-400 block">Vehicle:</span>
                    <strong className="font-mono text-gray-900 dark:text-white">{scannedPass.vehiclePlate}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Reason:</span>
                    <span>{scannedPass.reason}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Zone:</span>
                    <span>{scannedPass.parkingZone}</span>
                  </div>
                </div>

                {scannedPass.returnProofPhoto && (
                  <div className="p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center gap-2">
                    <img
                      src={scannedPass.returnProofPhoto}
                      alt="Student Proof"
                      className="w-12 h-12 rounded object-cover border"
                    />
                    <div className="text-[10px]">
                      <span className="font-bold text-emerald-600 block">✓ Return Proof Photo Captured</span>
                      <span className="text-gray-400">Inspected by Guard</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => approveGateExit(scannedPass.id)}
                    className="py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Approve Exit
                  </button>
                  <button
                    onClick={() => confirmGuardReturn(scannedPass.id)}
                    className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Confirm Returned
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Monitor of Students Currently Outside Gate */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-amber-500 animate-pulse" />
                  Live Students Outside Gate (Retrieving Helmets / Bags)
                </h2>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Real-time synchronized countdown timers. Overdue passes past 30 mins trigger Chief Warden escalation.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-gray-500">
                {activeExits.length} outside
              </span>
            </div>

            {activeExits.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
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
                  const secondsLeft = Math.max(0, Math.floor((pass.expiresAt - now) / 1000));
                  const mins = Math.floor(secondsLeft / 60);
                  const secs = secondsLeft % 60;
                  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

                  return (
                    <div
                      key={pass.id}
                      className={`p-4 rounded-xl border transition-all animate-row-slide-in ${
                        pass.isEscalated
                          ? 'border-red-500 bg-red-100/50 dark:bg-red-950/60 ring-2 ring-red-500'
                          : isOverdue
                          ? 'border-red-400 dark:border-red-800 animate-overdue-flash'
                          : 'border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20'
                      }`}
                      style={{
                        animationDelay: `${pIdx * 60}ms`,
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-gray-900 dark:text-white">
                              {pass.id}
                            </span>
                            <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                              {pass.studentName} ({pass.studentRoll})
                            </span>
                            {pass.isEscalated && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white animate-pulse">
                                ⚠️ Supervisor Escalated
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Reason: <strong>{pass.reason}</strong> &bull; {pass.parkingZone}
                          </p>
                          <p className="text-[11px] font-mono text-gray-500">
                            Plate: {pass.vehiclePlate} &bull; Tel: {pass.studentPhone}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs text-gray-500 font-medium">Time Remaining</div>
                          <div className={`font-mono text-2xl font-extrabold ${isOverdue ? 'text-red-600 dark:text-red-400 animate-pulse' : 'text-amber-600 dark:text-amber-400'}`}>
                            {isOverdue ? 'OVERDUE' : timeFormatted}
                          </div>
                          {isOverdue && (
                            <span className="text-[10px] font-bold text-red-600 uppercase flex items-center justify-end gap-1">
                              <AlertTriangle className="w-3 h-3" /> Exceeded 15 Mins
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-200/60 dark:border-gray-800 text-xs">
                        <span className="text-gray-500 text-[11px]">
                          Approved exit: {pass.exitApprovedAt ? new Date(pass.exitApprovedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setAuditPass(pass)}
                            className="px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-semibold text-xs hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>View Audit Trail</span>
                          </button>
                          <button
                            onClick={() => approveGateExit(pass.id)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Re-stamp Exit
                          </button>
                          <button
                            onClick={() => confirmGuardReturn(pass.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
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

          {/* Completed Logs */}
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1F2937] shadow-sm space-y-4">
            <h3 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              Completed Guard Exit Logs (Today)
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400">
                    <th className="py-2.5 px-3">Pass ID</th>
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3">Turnaround</th>
                    <th className="py-2.5 px-3">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {completedLogs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                      <td className="py-2.5 px-3 font-mono font-bold text-gray-900 dark:text-white">
                        {log.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-gray-800 dark:text-gray-200">
                        {log.studentName} ({log.studentRoll})
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                        {log.reason}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                        {log.turnaroundMinutes || 8} mins
                      </td>
                      <td className="py-2.5 px-3 text-emerald-600 flex items-center gap-1 font-semibold">
                        <CheckCircle className="w-3.5 h-3.5" /> Guard Cleared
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
