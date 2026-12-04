import React from 'react';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

const STATS = [
  { number: 2847, label: 'Rides Tracked', suffix: '+', icon: '🛺' },
  { number: 491, label: 'Helmets Shared', suffix: '+', icon: '🏍️' },
  { number: 1203, label: 'Gate Passes Used', suffix: '+', icon: '🎫' },
  { number: 15, label: 'Minutes Max Wait', suffix: ' min', icon: '⚡' },
];

export const StatsStripSection: React.FC = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });

  return (
    <section
      ref={ref}
      className="rounded-3xl bg-[#0A0F1E] text-white border-y border-emerald-500/30 p-6 sm:p-10 shadow-xl relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-amber-500/10 pointer-events-none" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 relative z-10 text-center">
        {STATS.map((stat) => (
          <div key={stat.label} className="space-y-1.5">
            <span className="text-2xl block">{stat.icon}</span>
            <div className="font-mono font-extrabold text-3xl sm:text-4xl text-[#10B981]">
              {inView ? (
                <CountUp end={stat.number} duration={2.2} suffix={stat.suffix} separator="," />
              ) : (
                `0${stat.suffix}`
              )}
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-300">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
