import React, { useEffect, useRef, useState } from 'react';

export const ScrollProgress: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const computeProgress = () => {
      frameRef.current = null;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      if (docHeight <= 0) {
        setProgress((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const next = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setProgress((prev) => (Math.abs(prev - next) < 0.15 ? prev : next));
    };

    const handleScrollOrResize = () => {
      if (frameRef.current === null) {
        frameRef.current = window.requestAnimationFrame(computeProgress);
      }
    };

    computeProgress();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-slate-900/5 dark:bg-white/5"
    >
      <div
        className="h-full bg-gradient-to-r from-[#10B981] via-[#6366F1] to-[#F59E0B] shadow-[0_0_10px_rgba(16,185,129,0.55)] transition-[width] duration-75 ease-out will-change-[width]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};