import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Tilt3DCard } from '../Tilt3DCard';
import { useBuggyRide } from '../../context/BuggyRideContext';

const FEATURES = [
  {
    icon: '🛺',
    title: 'Smart Ride Tracker',
    desc: 'Live e-buggy & campus carpool GPS along Kaladhungi Road with real-time seat dots and ETA countdowns.',
    accent: 'border-emerald-500/40 hover:border-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    tab: 'live-tracker',
  },
  {
    icon: '🏍️',
    title: 'Spare Helmet Carpool',
    desc: 'Verified student riders carrying certified ISI spare helmets, Haversine detour badges & fair UPI splits.',
    accent: 'border-indigo-500/40 hover:border-indigo-400',
    badge: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
    tab: 'find-rides',
  },
  {
    icon: '🎫',
    title: '15-Min Gate Pass',
    desc: 'Forgot your helmet on your bike? Step out to outer lots with a geo-fenced QR pass synced to Gate 1.',
    accent: 'border-amber-500/40 hover:border-amber-400',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    tab: 'gate-pass',
  },
];

export const FeatureCardsSection: React.FC = () => {
  const { setActiveTab } = useBuggyRide();

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            Campus Mobility Stack
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Three core modules built for Amrapali
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FEATURES.map((feat, idx) => (
          <motion.div
            key={feat.title}
            initial={{ y: 50, opacity: 0, rotateX: 10 }}
            whileInView={{ y: 0, opacity: 1, rotateX: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: idx * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt3DCard
              onClick={() => setActiveTab(feat.tab)}
              className={`h-full p-7 rounded-3xl bg-white/85 dark:bg-[#111827]/85 backdrop-blur-xl border ${feat.accent} shadow-lg hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-between gap-5`}
            >
              <div className="space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${feat.badge}`}>
                  {feat.icon}
                </div>
                <h3 className="font-display font-bold text-xl text-[#0F172A] dark:text-white">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {feat.desc}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>Explore Module</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Tilt3DCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
