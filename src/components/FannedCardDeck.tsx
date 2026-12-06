import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useBuggyRide } from '../context/useBuggyRide';
import { CommuteArtwork } from './CommuteSceneCards';
import type { SceneType } from './commuteScenes';

const cards: {
  title: string;
  tag: string;
  description: string;
  art: SceneType;
  color: string;
}[] = [
  {
    title: 'College Gate',
    tag: 'CAMPUS POOL',
    description: 'Meet fellow students at the campus gate and head out together.',
    art: 'gate',
    color: '#E8B665',
  },
  {
    title: 'Quick Pillion',
    tag: '2-WHEELER',
    description: 'A quick, shared trip with a spare helmet for your passenger.',
    art: 'scooter',
    color: '#E98B78',
  },
  {
    title: 'Verified Circle',
    tag: 'WOMEN ONLY',
    description: 'Find trusted ride circles built around verified campus communities.',
    art: 'route',
    color: '#A8C7A1',
  },
  {
    title: 'Office Run',
    tag: 'WORKPLACE',
    description: 'Match with colleagues on the same campus and office road.',
    art: 'stop',
    color: '#8BB4CE',
  },
  {
    title: 'No Profit',
    tag: 'FUEL SHARE',
    description: 'Share the cost of fuel fairly. No markup, just a better way to travel.',
    art: 'seats',
    color: '#B8A4D7',
  },
];

export const FannedCardDeck: React.FC = () => {
  const [selected, setSelected] = useState<number | null>(null);
  const [fan, setFan] = useState(true);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [fanSpread, setFanSpread] = useState<number>(() => {
    if (typeof window === 'undefined') return 188;
    if (window.innerWidth < 640) return 27;
    if (window.innerWidth < 1024) return 110;
    return 188;
  });
  const { setActiveTab } = useBuggyRide();

  useEffect(() => {
    const updateSpread = () => {
      if (window.innerWidth < 640) setFanSpread(27);
      else if (window.innerWidth < 1024) setFanSpread(110);
      else setFanSpread(188);
    };
    updateSpread();
    window.addEventListener('resize', updateSpread, { passive: true });
    return () => window.removeEventListener('resize', updateSpread);
  }, []);

  useEffect(() => {
    const element = document.querySelector<HTMLElement>('[data-card-deck]');
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setFan(true);
      },
      { threshold: 0.15 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (selected === null) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
      if (event.key === 'ArrowRight') {
        setSelected((index) => (index === null ? null : (index + 1) % cards.length));
      }
      if (event.key === 'ArrowLeft') {
        setSelected((index) =>
          index === null ? null : (index + cards.length - 1) % cards.length
        );
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const activeCard = selected === null ? null : cards[selected];
  const isCompactDeck = fanSpread === 27;

  return (
    <section className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-[#F4EBDC]/95 px-5 py-10 shadow-sm dark:border-white/10 dark:bg-[#111827]/95 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-3xl text-center">
        <p className="editorial-kicker">Choose your kind of commute</p>
        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.05em] text-slate-900 dark:text-white sm:text-5xl">
          A seat for every <span className="text-[#D6634A]">story.</span>
        </h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase tracking-[.13em] text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => setFan((prev) => !prev)}
            className="cursor-pointer underline-offset-4 hover:text-emerald-600 hover:underline dark:hover:text-emerald-400"
          >
            {fan ? 'Deck fanned • Tap to stack' : 'Tap to fan the deck'}
          </button>
          <span>
            {isCompactDeck ? 'Swipe to browse • Tap a card' : 'Hover or tap any card to bring forward'}
          </span>
        </div>
      </div>

      <div
        data-card-deck
        onMouseEnter={() => setFan(true)}
        className={`relative mx-auto mt-8 flex max-w-6xl items-center ${
          isCompactDeck
            ? 'h-[245px] justify-start gap-2.5 overflow-x-auto px-4 snap-x snap-mandatory'
            : 'h-[370px] justify-center'
        }`}
        style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
      >
        {cards.map((card, index) => {
          const offset = index - (cards.length - 1) / 2;
          const isHovered = hoveredCard === index;
          return (
            <button
              key={card.tag}
              type="button"
              onClick={() => setSelected(index)}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              aria-label={`Open ${card.tag}: ${card.title}`}
              className={`deck-card group ${
                isCompactDeck
                  ? 'relative h-[196px] w-[148px] flex-none snap-center'
                  : 'absolute h-[285px] w-[195px] sm:h-[310px] sm:w-[215px]'
              } flex cursor-pointer flex-col justify-between overflow-hidden rounded-[1.4rem] border border-white/80 p-2 text-left shadow-[0_22px_42px_rgba(48,38,25,.22)] transition-[transform,box-shadow] duration-400 ease-[cubic-bezier(.2,.8,.2,1)] hover:z-30 hover:shadow-[0_32px_60px_rgba(48,38,25,.38)] focus-visible:z-30`}
              style={{
                backgroundColor: card.color,
                transform: isCompactDeck
                  ? `translateY(${fan ? Math.abs(offset) * 4 : 0}px) rotateZ(${
                      fan ? offset * 1.5 : 0
                    }deg) scale(${isHovered ? 1.03 : 1})`
                  : `translateX(${fan ? offset * fanSpread : offset * 28}px) translateY(${
                      fan ? -Math.abs(offset) * 12 - (isHovered ? 22 : 0) : 0
                    }px) rotateZ(${fan ? offset * 5.5 : offset * 1.5}deg) rotateY(${
                      fan ? offset * -3 : 0
                    }deg) scale(${isHovered ? 1.08 : fan ? 1 - Math.abs(offset) * 0.015 : 0.96})`,
                zIndex: isCompactDeck ? 'auto' : isHovered ? 30 : 10 - Math.abs(Math.round(offset)),
              }}
            >
              <span className="absolute left-3.5 top-3.5 z-10 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[8.5px] font-black tracking-[.12em] text-slate-900 shadow-xs">
                {card.tag}
              </span>
              <div className="h-[68%] w-full overflow-hidden rounded-[1rem] bg-[#F5EBDD]">
                <CommuteArtwork scene={card.art} label="" usePhoto />
              </div>
              <div className="px-2 pb-1.5 pt-2.5">
                <p className="truncate font-display text-base font-extrabold leading-tight tracking-tight text-slate-950 sm:text-lg">
                  {card.title}
                </p>
                <span className="mt-0.5 block font-mono text-[9.5px] font-bold uppercase tracking-[.12em] text-slate-900/75">
                  BuggyRide / {String(index + 1).padStart(2, '0')}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {activeCard &&
        selected !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelected(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="deck-story-title"
              className="animate-modal-in relative grid max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto rounded-[1.75rem] border border-white/20 bg-[#FAF7F0] shadow-2xl dark:bg-[#111827] md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close story"
                className="absolute right-3 top-3 z-10 cursor-pointer rounded-full bg-white/90 p-2 text-slate-700 shadow-sm transition hover:rotate-90 dark:bg-slate-800 dark:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="min-h-64 bg-[#F4EBDC] p-4 dark:bg-slate-900 md:min-h-[380px]">
                <CommuteArtwork
                  key={activeCard.art}
                  scene={activeCard.art}
                  label={`${activeCard.title} illustration`}
                  usePhoto
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-9">
                <p className="editorial-kicker">{activeCard.tag}</p>
                <h3
                  id="deck-story-title"
                  className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                >
                  {activeCard.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeCard.description}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelected((selected + cards.length - 1) % cards.length)
                    }
                    className="cursor-pointer rounded-full border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected((selected + 1) % cards.length)}
                    className="cursor-pointer rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950"
                  >
                    Next →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(null);
                      setActiveTab('find-rides');
                    }}
                    className="cursor-pointer rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
                  >
                    Find Rides
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="ml-auto cursor-pointer rounded-full border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};