import React, { useEffect, useRef, useState } from 'react';

const STREET_LAYERS = [
  {
    src: '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
    fallback: '/photos/b08c19ba0c7eaebde91264f981f4d4a2.webp',
    label: 'Campus Avenue',
  },
  {
    src: '/photos/b08c19ba0c7eaebde91264f981f4d4a2.webp',
    fallback: '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
    label: 'Haldwani Corridor',
  },
  {
    src: '/photos/cartoon-alley-3d-animation-style-kids_720722-6795.webp',
    fallback: '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
    label: 'Evening Transit',
  },
] as const;

export const ScrollStreetCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [sources, setSources] = useState<string[]>(() =>
    STREET_LAYERS.map((l) => l.src)
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Eagerly decode all three street photographs on mount to eliminate scroll pop-in
    const preloaded: HTMLImageElement[] = [];
    STREET_LAYERS.forEach((layer, idx) => {
      const img = new Image();
      img.decoding = 'sync';
      img.src = layer.src;
      img.onerror = () => {
        setSources((prev) => {
          if (prev[idx] === layer.fallback) return prev;
          const next = [...prev];
          next[idx] = layer.fallback;
          return next;
        });
      };
      preloaded.push(img);
    });

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frameId = 0;
    let currentP = 0;
    let targetP = 0;
    let lastReportedIdx = 0;

    const updateTargetScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetP = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const renderFrame = () => {
      if (prefersReduced) {
        currentP = targetP;
      } else {
        currentP += (targetP - currentP) * 0.14;
      }

      const scaled = currentP * (STREET_LAYERS.length - 1);
      const nextIdx = Math.min(
        STREET_LAYERS.length - 1,
        Math.round(scaled)
      );
      if (nextIdx !== lastReportedIdx) {
        lastReportedIdx = nextIdx;
        setActiveIndex(nextIdx);
      }

      layerRefs.current.forEach((el, idx) => {
        if (!el) return;
        const distance = Math.abs(scaled - idx);
        const opacity = prefersReduced
          ? idx === 0
            ? 1
            : 0
          : Math.max(0, Math.min(1, 1 - distance));
        const depthScale = prefersReduced
          ? 1
          : 1.04 + currentP * 0.1 + idx * 0.02;
        const translateY = prefersReduced
          ? 0
          : (currentP - idx * 0.45) * -48;
        const translateX = prefersReduced
          ? 0
          : Math.sin(currentP * Math.PI * 2 + idx) * 14;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0) scale(${depthScale.toFixed(3)})`;
      });

      if (!prefersReduced && Math.abs(targetP - currentP) > 0.0005) {
        frameId = window.requestAnimationFrame(renderFrame);
      } else {
        frameId = 0;
      }
    };

    const onScrollOrResize = () => {
      updateTargetScroll();
      if (!frameId) {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    updateTargetScroll();
    renderFrame();

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      preloaded.length = 0;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="street-world-stage pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden bg-[#FAF7F0] dark:bg-[#090D16]"
    >
      {STREET_LAYERS.map((layer, idx) => (
        <div
          key={layer.label}
          ref={(el) => {
            layerRefs.current[idx] = el;
          }}
          style={{
            opacity: idx === 0 ? 1 : 0,
            transform: 'translate3d(0, 0, 0) scale(1.04)',
          }}
          className="will-change-transform-opacity absolute inset-0 h-full w-full transition-opacity duration-300"
        >
          <img
            src={sources[idx]}
            alt=""
            loading="eager"
            decoding="sync"
            onError={() => {
              setSources((prev) => {
                if (prev[idx] === layer.fallback) return prev;
                const next = [...prev];
                next[idx] = layer.fallback;
                return next;
              });
            }}
            className="h-full w-full object-cover object-center saturate-[1.06] contrast-[1.03]"
          />
        </div>
      ))}

      {/* Editorial readability scrim so cards and text remain crisp across light & dark modes */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          activeIndex === 0
            ? 'bg-gradient-to-b from-[#FAF7F0]/78 via-[#FAF7F0]/84 to-[#FAF7F0]/92 dark:from-[#090D16]/76 dark:via-[#090D16]/84 dark:to-[#090D16]/94'
            : activeIndex === 1
              ? 'bg-gradient-to-b from-[#FAF7F0]/82 via-[#FAF7F0]/78 to-[#FAF7F0]/92 dark:from-[#090D16]/80 dark:via-[#090D16]/78 dark:to-[#090D16]/94'
              : 'bg-gradient-to-b from-[#FAF7F0]/84 via-[#FAF7F0]/82 to-[#FAF7F0]/95 dark:from-[#090D16]/82 dark:via-[#090D16]/82 dark:to-[#090D16]/95'
        }`}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(16,185,129,0.12),transparent_55%),radial-gradient(circle_at_20%_75%,rgba(245,158,11,0.10),transparent_55%)]" />
    </div>
  );
};