import React, { useState, useEffect } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Info, 
  X,
  ShieldAlert,
  MapPin,
  Phone,
  Radio
} from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useBuggyRide();

  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 mx-auto flex w-auto max-w-sm flex-col gap-2 pointer-events-none sm:left-auto sm:right-4 sm:w-full xl:bottom-4">
      {toasts.map(toast => {
        let bg = 'bg-slate-900 text-white';
        let Icon = Info;

        if (toast.type === 'success') {
          bg = 'bg-emerald-600 text-white';
          Icon = CheckCircle;
        } else if (toast.type === 'warning') {
          bg = 'bg-amber-600 text-white';
          Icon = AlertTriangle;
        } else if (toast.type === 'error') {
          bg = 'bg-red-600 text-white';
          Icon = XCircle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl shadow-lg border border-white/10 ${bg} animate-in slide-in-from-bottom-5 duration-200 transition-all`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs font-medium flex-1 leading-relaxed">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/80 hover:text-white p-0.5 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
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
  const [gpsSim, setGpsSim] = useState<{ lat: number; lng: number }>({ lat: 29.2225, lng: 79.4395 });

  useEffect(() => {
    if (isOpen) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => {
            setGpsSim({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          () => {
            // fallback university coordinates (e.g. Amrapali University Haldwani campus)
            setGpsSim({ lat: 29.2225, lng: 79.4395 });
          }
        );
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-red-500/30 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden animate-modal-in">
        
        {/* Top Emergency Beacon Bar */}
        <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 flex items-center justify-center animate-pulse">
            <ShieldAlert className="w-7 h-7 text-red-600" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-[#0F172A] dark:text-[#F8FAFC]">
              Campus Security SOS
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Direct emergency dispatch to Gate 1 security patrol
            </p>
          </div>
        </div>

        {isSosActive ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-600 text-white animate-pulse">
                <Radio className="w-3.5 h-3.5 animate-spin" /> SOS BROADCAST ACTIVE
              </span>
              <p className="text-xs text-red-700 dark:text-red-300 font-medium">
                Live beacon transmitting every 3 seconds to Campus Security Patrol and {user.emergencyContact.name}.
              </p>
              <div className="text-[11px] font-mono text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-900 p-2 rounded-lg border border-red-100 dark:border-red-950">
                GPS: {gpsSim?.lat.toFixed(5)}, {gpsSim?.lng.toFixed(5)} (Campus Gate 1 Sector)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={`tel:${user.emergencyContact.phone}`}
                className="flex items-center gap-2.5 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-xs hover:border-emerald-500 border border-transparent transition-colors"
              >
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Gate 1 Security</p>
                  <span className="text-emerald-600 font-bold">{user.emergencyContact.phone}</span>
                </div>
              </a>
              <a
                href="tel:112"
                className="flex items-center gap-2.5 p-3 bg-red-50 dark:bg-red-950/30 rounded-xl text-xs border border-red-200 dark:border-red-900/50 hover:bg-red-100 transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <div>
                  <p className="font-semibold text-red-900 dark:text-red-200">National SOS</p>
                  <span className="text-red-600 font-mono font-bold">Dial 112</span>
                </div>
              </a>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={cancelSos}
                className="flex-1 py-3 px-4 rounded-xl bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 font-bold text-xs text-gray-800 dark:text-gray-200 transition-all cursor-pointer"
              >
                Cancel SOS Alert
              </button>
              <button
                onClick={onClose}
                className="py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all cursor-pointer"
              >
                Keep Active & Close
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Triggering this alerts university gate patrol guards, campus security quick-response vehicle, and your emergency contacts with real-time GPS coordinates.
            </p>

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Simulated Device GPS: 29.2225° N, 79.4395° E (Amrapali Campus Zone)</span>
            </div>

            {/* Safety Confirmation Latch */}
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedLatch}
                onChange={e => setConfirmedLatch(e.target.checked)}
                className="mt-0.5 rounded text-red-600 focus:ring-red-500 w-4 h-4"
              />
              <span className="text-xs text-gray-700 dark:text-gray-300">
                I confirm this is an emergency requiring immediate security or roadside assistance.
              </span>
            </label>

            <div className="flex gap-2 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-100 dark:hover:bg-gray-800 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={!confirmedLatch}
                onClick={() => {
                  triggerSos();
                  onClose();
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  confirmedLatch
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30'
                    : 'bg-gray-300 dark:bg-gray-800 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                Dispatch SOS Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
