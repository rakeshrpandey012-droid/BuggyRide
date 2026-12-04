import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { HardHat } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Check, RotateCcw, X } from 'lucide-react';
import { useBuggyRide } from '../../context/useBuggyRide';

const CARPOOL_CARDS = [
  { id: 'c1', rider: 'Priya S.', dept: 'B.Tech CSE', from: 'Hostel A', to: 'Main Gate', time: '8:15 AM', helmet: true, seats: 1, fare: 20, gradient: 'from-emerald-500 to-teal-700' },
  { id: 'c2', rider: 'Rahul M.', dept: 'MBA 1st Yr', from: 'Canteen', to: 'Parking', time: '8:30 AM', helmet: false, seats: 1, fare: 15, gradient: 'from-indigo-500 to-purple-700' },
  { id: 'c3', rider: 'Anjali K.', dept: 'B.Tech ECE', from: 'Library', to: 'Gate 2', time: '9:00 AM', helmet: true, seats: 2, fare: 25, gradient: 'from-amber-500 to-orange-600' },
];

interface SwipeCardProps {
  ride: (typeof CARPOOL_CARDS)[number];
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ ride, onSwipeRight, onSwipeLeft }) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 160], [-18, 18]);
  const joinOpacity = useTransform(x, [20, 100], [0, 1]);
  const skipOpacity = useTransform(x, [-100, -20], [1, 0]);

  return (
    <motion.div
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 90) onSwipeRight();
        else if (info.offset.x < -90) onSwipeLeft();
      }}
      whileDrag={{ scale: 1.02 }}
      className="relative w-full max-w-[320px] h-[390px] rounded-3xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-700 shadow-2xl overflow-hidden cursor-grab active:cursor-grabbing select-none flex flex-col justify-between"
    >
      <motion.div
        style={{ opacity: joinOpacity }}
        className="absolute top-5 left-5 z-20 px-3 py-1 rounded-xl bg-emerald-600 text-white font-mono font-extrabold text-sm shadow-lg"
      >
        ✅ JOIN!
      </motion.div>
      <motion.div
        style={{ opacity: skipOpacity }}
        className="absolute top-5 right-5 z-20 px-3 py-1 rounded-xl bg-red-600 text-white font-mono font-extrabold text-sm shadow-lg"
      >
        ❌ SKIP
      </motion.div>

      <div className={`h-40 bg-gradient-to-br ${ride.gradient} p-5 flex flex-col justify-between text-white`}>
        <div className="flex items-center justify-between text-xs font-mono">
          <span>{ride.time}</span>
          {ride.helmet && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md font-bold">
              <HardHat className="w-3 h-3" /> Helmet
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-display font-extrabold text-lg">
            {ride.rider.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="font-display font-bold text-lg leading-tight">{ride.rider}</h4>
            <span className="text-xs text-white/80">{ride.dept}</span>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase text-gray-400">Campus Route</span>
          <p className="font-display font-bold text-base text-gray-900 dark:text-white">
            {ride.from} &rarr; {ride.to}
          </p>
        </div>

        <div className="flex items-center justify-between text-xs border-t border-gray-100 dark:border-gray-800 pt-3">
          <span className="text-gray-500 dark:text-gray-400">{ride.seats} seat(s) left</span>
          <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
            ₹{ride.fare} UPI
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSwipeLeft}
            className="py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold text-xs flex items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            <X className="w-4 h-4 text-red-500" /> Skip
          </button>
          <button
            type="button"
            onClick={onSwipeRight}
            className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
          >
            <Check className="w-4 h-4" /> Join Ride
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export const CarpoolStackSection: React.FC = () => {
  const { addToast, setActiveTab } = useBuggyRide();
  const [index, setIndex] = useState(0);

  const currentRide = CARPOOL_CARDS[index];

  const handleJoin = () => {
    if (!currentRide) return;
    confetti({
      particleCount: 90,
      spread: 65,
      origin: { y: 0.7 },
      colors: ['#10B981', '#6366F1', '#F59E0B'],
    });
    addToast(`🎉 Ride request sent to ${currentRide.rider}!`, 'success');
    setIndex((prev) => prev + 1);
  };

  const handleSkip = () => {
    setIndex((prev) => prev + 1);
  };

  return (
    <section className="rounded-3xl p-6 sm:p-10 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 shadow-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            🏍️ Swipe-to-Pool Carpool Stack
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-white">
            Drag right to join a peer heading your way
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            Match instantly with Amrapali riders carrying spare ISI helmets. Swipe right to send a pickup request or browse the full live feed.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('find-rides')}
            className="btn-shimmer px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <span>Open Full Rides Feed &rarr;</span>
          </button>
        </div>

        <div className="lg:col-span-6 flex items-center justify-center min-h-[410px] relative">
          {currentRide ? (
            <div className="relative w-full max-w-[320px] flex items-center justify-center">
              {CARPOOL_CARDS[index + 2] && (
                <div className="absolute inset-0 rounded-3xl bg-slate-200 dark:bg-slate-800 scale-90 -translate-y-5 opacity-50 pointer-events-none" />
              )}
              {CARPOOL_CARDS[index + 1] && (
                <div className="absolute inset-0 rounded-3xl bg-slate-100 dark:bg-slate-800/80 scale-95 -translate-y-2.5 opacity-80 pointer-events-none" />
              )}
              <SwipeCard key={currentRide.id} ride={currentRide} onSwipeRight={handleJoin} onSwipeLeft={handleSkip} />
            </div>
          ) : (
            <div className="text-center space-y-3 p-8 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700">
              <p className="font-display font-bold text-base text-gray-900 dark:text-white">
                All nearby carpool cards viewed!
              </p>
              <button
                type="button"
                onClick={() => setIndex(0)}
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Replay Stack
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
