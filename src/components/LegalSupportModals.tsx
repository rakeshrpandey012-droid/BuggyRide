import React from 'react';
import { PhoneCall, ShieldCheck, X } from 'lucide-react';

export type LegalModalType = 'terms' | 'privacy' | 'refund' | 'support' | null;

interface LegalSupportModalProps {
  type: LegalModalType;
  onClose: () => void;
}

const MODAL_CONTENT: Record<
  Exclude<LegalModalType, null>,
  { kicker: string; title: string; subtitle: string; body: string[] }
> = {
  terms: {
    kicker: 'POLICY • 01',
    title: 'Terms of Service',
    subtitle: 'BuggyRide Mobility Platform • Amrapali & Haldwani',
    body: [
      'BuggyRide connects verified university commuters and registered fleet partners for shared rides and timed campus gate passes.',
      'Drivers must hold a valid driving license, RC, and insurance, and must comply with mandatory ISI-marked helmet rules for two-wheeler pillion riders.',
      'Fuel-cost sharing is capped to fair distance-based rates and must not be used for unlicensed commercial solicitation.',
    ],
  },
  privacy: {
    kicker: 'POLICY • 02',
    title: 'Privacy Policy',
    subtitle: 'Data Minimization & Row-Level Security',
    body: [
      'Your profile, phone number, and emergency contact are protected by Supabase Row-Level Security (RLS) and shared only with active ride participants or authorized Gate Security staff.',
      'GPS coordinates for 120m Gate Geo-Fencing and SOS beacons are processed on-device or transmitted only during explicit pass issuance or emergency alerts.',
    ],
  },
  refund: {
    kicker: 'POLICY • 03',
    title: 'Cancellation & Refund Policy',
    subtitle: 'Fair Seat Release & Settlement Rules',
    body: [
      'Passengers may cancel a reserved seat before boarding to automatically restore seat inventory.',
      'Online Razorpay payments cancelled prior to trip start are eligible for full refund within 5–7 business days; direct UPI transfers are settled directly with the driver.',
    ],
  },
  support: {
    kicker: 'SAFETY DESK • 24/7',
    title: 'Campus & Rider Safety Support',
    subtitle: 'Immediate Assistance & Gate Security Desk',
    body: [
      'For urgent roadside or gate issues, contact Amrapali Main Gate 1 Security Desk (+91 5946 238201) or dial National Emergency 112.',
      'All rides include a 4-digit boarding OTP, live route tracking, and immutable Gate Audit Logs.',
    ],
  },
};

export const LegalSupportModal: React.FC<LegalSupportModalProps> = ({ type, onClose }) => {
  if (!type) return null;
  const content = MODAL_CONTENT[type];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 backdrop-blur-md animate-fade-in sm:items-center sm:p-4"
    >
      <div className="relative w-full max-w-md space-y-4 rounded-t-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/95 animate-modal-in sm:rounded-[2rem]">
        <div className="flex items-start justify-between border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                type === 'support'
                  ? 'border-red-500/30 bg-red-500/15 text-red-500'
                  : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-500'
              }`}
            >
              {type === 'support' ? (
                <PhoneCall className="h-5 w-5" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </span>
            <div>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                {content.kicker}
              </span>
              <h3 className="font-display text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {content.title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{content.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {content.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {type === 'support' && (
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <a
              href="tel:+915946238201"
              className="btn-shimmer rounded-xl bg-emerald-500 px-3 py-2.5 text-center font-extrabold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Call Gate 1 Desk
            </a>
            <a
              href="tel:112"
              className="rounded-xl bg-red-600 px-3 py-2.5 text-center font-extrabold text-white transition-colors hover:bg-red-500"
            >
              Dial 112 SOS
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full cursor-pointer rounded-xl bg-slate-900 py-3 text-xs font-extrabold text-white transition-colors hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/15"
        >
          Close
        </button>
      </div>
    </div>
  );
};