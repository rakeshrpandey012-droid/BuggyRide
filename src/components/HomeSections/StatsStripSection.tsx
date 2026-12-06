import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

const STATS = [
  { number: 2847, label: 'Rides Tracked', suffix: '+', icon: '🛺' },
  { number: 491, label: 'Helmets Shared', suffix: '+', icon: '🏍️' },
  { number: 1203, label: 'Gate Passes Used', suffix: '+', icon: '🎫' },
  { number: 15, label: 'Minutes Max Wait', suffix: ' min', icon: '⚡' },
];

const AnimatedStatValue: React.FC<{
  value: number;
  suffix: string;
  active: boolean;
}> = ({ value, suffix, active }) => {
  const hasCompletedRef = useRef(false);
  const [count, setCount] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      hasCompletedRef.current = true;
      return value;
    }
    return 0;
  });

  useEffect(() => {
    if (!active || hasCompletedRef.current) return;

    const duration = 1600;
    let startTime: number | null = null;
    let frame = 0;

    const animate = (time: number) => {
      if (startTime === null) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      const nextVal = Math.round(value * easedProgress);
      setCount(nextVal);
      if (progress < 1) {
        frame = window.requestAnimationFrame(animate);
      } else {
        hasCompletedRef.current = true;
        setCount(value);
      }
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [active, value]);

  return (
    <>
      {count.toLocaleString()}
      {suffix}
    </>
  );
};

export const StatsStripSection: React.FC = () => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const [forceVisible, setForceVisible] = useState(false);

  // Safety fallback so counters never stay stuck at 0 on fast scrolls or short viewports
  useEffect(() => {
    const timer = window.setTimeout(() => setForceVisible(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const shouldAnimate = inView || forceVisible;

  return (
    <section
      ref={ref}
      className="relative overflow-hidden rounded-3xl border-y border-emerald-500/30 bg-[#0A0F1E] p-6 text-white shadow-xl sm:p-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-amber-500/10" />
      <div className="relative z-10 grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="space-y-1.5">
            <span className="block text-2xl">{stat.icon}</span>
            <div className="font-mono text-3xl font-extrabold text-[#10B981] sm:text-4xl">
              <AnimatedStatValue
                value={stat.number}
                suffix={stat.suffix}
                active={shouldAnimate}
              />
            </div>
            <p className="text-xs font-medium text-gray-300 sm:text-sm">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};