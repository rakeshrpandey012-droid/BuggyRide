import React from 'react';
import { PhoneCall, ShieldCheck, X } from 'lucide-react';

export type LegalModalType = 'terms' | 'privacy' | 'refund' | 'support' | null;

interface LegalSupportModalProps {
  type: LegalModalType;
  onClose: () => void;
}

const MODAL_CONTENT: Record<Exclude<LegalModalType, null>, { title: string; subtitle: string; body: string[] }> = {
  terms: {
    title: 'Terms of Service',
    subtitle: 'BuggyRide Mobility Platform • Amrapali & Haldwani',
    body: [
      'BuggyRide connects verified university commuters and registered fleet partners for shared rides and timed campus gate passes.',
      'Drivers must hold a valid driving license, RC, and insurance, and must comply with mandatory ISI-marked helmet rules for two-wheeler pillion riders.',
      'Fuel-cost sharing is capped to fair distance-based rates and must not be used for unlicensed commercial solicitation.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Data Minimization & Row-Level Security',
    body: [
      'Your profile, phone number, and emergency contact are protected by Supabase Row-Level Security (RLS) and shared only with active ride participants or authorized Gate Security staff.',
      'GPS coordinates for 120m Gate Geo-Fencing and SOS beacons are processed on-device or transmitted only during explicit pass issuance or emergency alerts.',
    ],
  },
  refund: {
    title: 'Cancellation & Refund Policy',
    subtitle: 'Fair Seat Release & Settlement Rules',
    body: [
      'Passengers may cancel a reserved seat before boarding to automatically restore seat inventory.',
      'Online Razorpay payments cancelled prior to trip start are eligible for full refund within 5–7 business days; direct UPI transfers are settled directly with the driver.',
    ],
  },
  support: {
    title: '24/7 Campus & Rider Safety Support',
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-modal-in space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600">
              {type === 'support' ? <PhoneCall className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            </span>
            <div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">{content.title}</h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">{content.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          {content.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {type === 'support' && (
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <a
              href="tel:+915946238201"
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center"
            >
              Call Gate 1 Desk
            </a>
            <a
              href="tel:112"
              className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-center"
            >
              Dial 112 SOS
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};
