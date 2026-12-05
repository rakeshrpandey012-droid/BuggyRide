import React, { useState, useEffect } from 'react';
import { useBuggyRide } from '../context/useBuggyRide';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Info,
  X,
  ShieldAlert,
  MapPin,
  Phone,
  Radio,
} from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useBuggyRide();

  return (
    <div className="pointer-events-none fixed bottom-20 left-3 right-3 z-50 mx-auto flex w-auto max-w-sm flex-col gap-2 sm:left-auto sm:right-4 sm:w-full xl:bottom-4">
      {toasts.map((toast) => {
        let badgeStyle = 'border-white/15 bg-[#0B1120]/95 text-white';
        let iconTone = 'text-sky-400';
        let Icon = Info;

        if (toast.type === 'success') {
          badgeStyle = 'border-emerald-500/40 bg-[#0B1120]/95 text-white';
          iconTone = 'text-emerald-400';
          Icon = CheckCircle;
        } else if (toast.type === 'warning') {
          badgeStyle = 'border-amber-500/40 bg-[#0B1120]/95 text-white';
          iconTone = 'text-amber-400';
          Icon = AlertTriangle;
        } else if (toast.type === 'error') {
          badgeStyle = 'border-red-500/50 bg-red-950/95 text-white';
          iconTone = 'text-red-300';
          Icon = XCircle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-xl transition-all duration-200 animate-in slide-in-from-bottom-5 ${badgeStyle}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconTone}`} />
            <div className="flex-1 text-xs font-medium leading-relaxed">
              {toast.message}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-lg p-0.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const SosEmergencyModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { isSosActive, triggerSos, cancelSos, user } = useBuggyRide();
  const [confirmedLatch, setConfirmedLatch] = useState(false);
  const [gpsSim, setGpsSim] = useState<{ lat: number; lng: number }>({
    lat: 29.2225,
    lng: 79.4395,
  });

  useEffect(() => {
    if (isOpen) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGpsSim({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          () => {
            // fallback university coordinates (Amrapali University Haldwani campus)
            setGpsSim({ lat: 29.2225, lng: 79.4395 });
          }
        );
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 backdrop-blur-md animate-fade-in sm:items-center sm:p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-t-[2rem] border border-red-500/35 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:bg-[#0B1120]/95 animate-modal-in sm:rounded-[2rem]">
        {/* Top Emergency Beacon Bar */}
        <div className="mb-4 flex items-center gap-3 text-red-600 dark:text-red-400">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/15 animate-pulse">
            <ShieldAlert className="h-7 w-7 text-red-500" />
          </div>
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-red-500">
              EMERGENCY DISPATCH
            </span>
            <h3 className="font-display text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Campus Security SOS
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Direct priority telemetry to Gate 1 security patrol
            </p>
          </div>
        </div>

        {isSosActive ? (
          <div className="space-y-4">
            <div className="space-y-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-center">
              <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                <Radio className="h-3.5 w-3.5 animate-spin" /> SOS BROADCAST ACTIVE
              </span>
              <p className="text-xs font-medium text-red-800 dark:text-red-200">
                Live beacon transmitting every 3 seconds to Campus Security Patrol and{' '}
                {user.emergencyContact.name}.
              </p>
              <div className="rounded-xl border border-red-500/20 bg-white p-2.5 font-mono text-[11px] text-slate-700 dark:bg-[#090D16] dark:text-slate-300">
                GPS: {gpsSim?.lat.toFixed(5)}, {gpsSim?.lng.toFixed(5)} (Campus Gate 1 Sector)
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={`tel:${user.emergencyContact.phone}`}
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-[#FAF7F0] p-3 text-xs transition-colors hover:border-emerald-500 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <Phone className="h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">Gate 1 Security</p>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {user.emergencyContact.phone}
                  </span>
                </div>
              </a>
              <a
                href="tel:112"
                className="flex items-center gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-xs transition-colors hover:bg-red-500/20"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
                <div>
                  <p className="font-bold text-red-900 dark:text-red-200">National SOS</p>
                  <span className="font-mono font-bold text-red-600 dark:text-red-400">
                    Dial 112
                  </span>
                </div>
              </a>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={cancelSos}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-xs font-bold text-slate-800 transition-all hover:bg-slate-200 dark:border-white/10 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
              >
                Cancel SOS Alert
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl bg-red-600 px-4 py-3 text-xs font-bold text-white transition-all hover:bg-red-500"
              >
                Keep Active &amp; Close
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Triggering this alerts university gate patrol guards, campus security quick-response
              vehicle, and your emergency contacts with real-time GPS coordinates.
            </p>

            <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              <MapPin className="h-4 w-4 shrink-0 text-amber-500" />
              <span className="font-mono text-[11px]">
                Device GPS: 29.2225° N, 79.4395° E (Amrapali Campus Zone)
              </span>
            </div>

            {/* Safety Confirmation Latch */}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-[#FAF7F0] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              <input
                type="checkbox"
                checked={confirmedLatch}
                onChange={(e) => setConfirmedLatch(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded text-red-600 focus:ring-red-500"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300">
                I confirm this is an emergency requiring immediate security or roadside assistance.
              </span>
            </label>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!confirmedLatch}
                onClick={() => {
                  triggerSos();
                  onClose();
                }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-extrabold transition-all ${
                  confirmedLatch
                    ? 'cursor-pointer bg-red-600 text-white shadow-lg shadow-red-600/30 hover:bg-red-500'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-white/10 dark:text-slate-500'
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                Dispatch SOS Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};