import React, { useState, useEffect } from 'react';

export const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const logoWord = "BuggyRide";

  const statuses = [
    "Verifying location...",
    "Loading campus map...",
    "Ready to ride 🏍️"
  ];

  useEffect(() => {
    // Sequentially switch status pills every 700ms
    const t1 = setTimeout(() => setStatusIndex(1), 700);
    const t2 = setTimeout(() => setStatusIndex(2), 1400);

    // Trigger exit transition after 2400ms
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2400);

    // Unmount after exit animation (2800ms total)
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 2800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  // Generate 80 living particle dots floating upward
  const particles = Array.from({ length: 80 }).map((_, i) => {
    const left = (i * 1.25 + (i % 7) * 2.3) % 100;
    const size = 1.5 + (i % 3);
    const duration = 4 + (i % 7) * 0.8;
    const delay = (i % 25) * 0.15;
    const opacity = 0.15 + ((i % 5) * 0.05);
    return { id: i, left, size, duration, delay, opacity };
  });

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden transition-all duration-400 select-none bg-[#090D16] text-[#F8FAFC] ${
        isExiting ? 'scale-105 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
      }`}
      style={{ willChange: 'transform, opacity' }}
    >
      {/* 80 Living CSS Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map(p => (
          <span
            key={p.id}
            className="absolute rounded-full bg-white block animate-particle-float"
            style={{
              left: `${p.left}%`,
              bottom: '-10px',
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Subtle Center Ambient Glow */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-[#10B981]/15 blur-[100px] pointer-events-none animate-pulse" />

      {/* Center Cinematic Container */}
      <div className="relative z-10 flex flex-col items-center px-4 text-center">
        {/* BuggyRide Logo with Character-by-Character Stagger */}
        <h1
          className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[#10B981] flex items-center justify-center"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          {logoWord.split('').map((char, index) => (
            <span
              key={index}
              className="inline-block animate-letter-slide opacity-0"
              style={{
                animationDelay: `${index * 60}ms`,
                animationFillMode: 'forwards',
                willChange: 'transform, opacity',
              }}
            >
              {char}
            </span>
          ))}
        </h1>

        {/* Tagline appearing 600ms after last letter */}
        <p
          className="text-white/60 text-xs sm:text-sm tracking-widest uppercase mt-3 font-medium opacity-0 animate-fade-in"
          style={{
            animationDelay: `${logoWord.length * 60 + 500}ms`,
            animationFillMode: 'forwards',
          }}
        >
          Campus rides. Reinvented.
        </p>

        {/* 200px Progress Bar Filling Left-to-Right */}
        <div className="w-[200px] h-1 bg-white/10 rounded-full mt-7 overflow-hidden relative">
          <div
            className="h-full bg-[#10B981] rounded-full animate-progress-fill shadow-[0_0_12px_#10B981]"
            style={{
              animationDuration: '2.4s',
              animationTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
              animationFillMode: 'forwards',
            }}
          />
        </div>

        {/* Sequential Crossfading Status Pills */}
        <div className="h-8 mt-4 flex items-center justify-center">
          <span
            key={statusIndex}
            className="text-xs font-mono text-emerald-400/90 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1 rounded-full animate-fade-in backdrop-blur-sm"
          >
            {statuses[statusIndex]}
          </span>
        </div>
      </div>
    </div>
  );
};
