import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCards, Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';
import 'swiper/css/pagination';

gsap.registerPlugin(ScrollTrigger);

interface CampusPhoto {
  src: string;
  fallback: string;
  label: string;
  tag: string;
}

const CAMPUS_PHOTOS: CampusPhoto[] = [
  {
    src: '/photos/serene-landscape-featuring-open-gates-sunset-with-mountains-river_1294240-32057.webp',
    fallback:
      '/photos/stylized-gate-opens-serene-landscape-sunset_1294240-57777.webp',
    label: 'Main Gate — Amrapali University',
    tag: 'GATE 1 CORRIDOR',
  },
  {
    src: '/photos/a4da87381a8e722b1e410a771ca2be27.webp',
    fallback:
      '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
    label: 'Buggy Wala on duty',
    tag: 'LIVE TRACKING',
  },
  {
    src: '/photos/couple-riding-the-scooter-illustration-svg-download-png-5126510.webp',
    fallback: '/photos/young-couple-on-scooter-in-rome-illustration-svg-download-png-8036338.webp',
    label: 'Chalo saath mein!',
    tag: 'SPARE HELMET POOL',
  },
  {
    src: '/photos/cartoon-alley-3d-animation-style-kids_720722-6795.webp',
    fallback: '/photos/b08c19ba0c7eaebde91264f981f4d4a2.webp',
    label: 'Evening ride back',
    tag: 'SOS PROTECTED',
  },
  {
    src: '/photos/generative-ai-empty-suburban-road-bus-stop-with-city-transportation-scheme-placard-inside-sign_934909-1794.webp',
    fallback:
      '/photos/74acfd62af31b0305c3559f8d12b0af3.webp',
    label: 'Gate pass in 15 mins',
    tag: 'QR QUICK EXIT',
  },
  {
    src: '/photos/friends-traveling-cabriolet-sea-background-with-men-women_1284-9146.webp',
    fallback:
      '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
    label: 'Morning first ride',
    tag: 'HALDWANI EXPRESS',
  },
];

export const PhotoGallerySection: React.FC = () => {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [imgSrcs, setImgSrcs] = useState<string[]>(() =>
    CAMPUS_PHOTOS.map((p) => p.src)
  );

  const handleImgError = (idx: number) => {
    setImgSrcs((prev) => {
      if (prev[idx] === CAMPUS_PHOTOS[idx].fallback) return prev;
      const next = [...prev];
      next[idx] = CAMPUS_PHOTOS[idx].fallback;
      return next;
    });
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      prefersReduced ||
      typeof window === 'undefined' ||
      window.innerWidth < 768
    ) {
      return;
    }
    if (!galleryRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.campus-photo-panel');
      if (panels.length <= 1) return;

      gsap.to(panels, {
        xPercent: -100 * (panels.length - 1),
        ease: 'none',
        scrollTrigger: {
          trigger: galleryRef.current,
          pin: true,
          scrub: 1,
          end: () => `+=${(trackRef.current?.offsetWidth || 1200) * 0.75}`,
        },
      });
    }, galleryRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            Campus Life Gallery
          </span>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
            Rolling through Amrapali &amp; Haldwani
          </h2>
        </div>
        <span className="hidden font-mono text-xs text-gray-500 dark:text-gray-400 md:inline">
          Scroll down to glide sideways &rarr;
        </span>
      </div>

      {/* Desktop: GSAP Horizontal Scroll Scrub */}
      <div ref={galleryRef} className="hidden overflow-hidden rounded-3xl md:block">
        <div ref={trackRef} className="flex gap-5 py-2">
          {CAMPUS_PHOTOS.map((photo, idx) => (
            <div
              key={photo.label}
              className="campus-photo-panel group relative h-[420px] w-[62vw] max-w-[680px] shrink-0 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-slate-100 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <img
                src={imgSrcs[idx]}
                alt={photo.label}
                loading="eager"
                decoding="async"
                onError={() => handleImgError(idx)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 space-y-1.5">
                <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {photo.tag}
                </span>
                <p className="font-display text-xl font-bold text-white">
                  {photo.label}
                </p>
                <div className="h-1 w-16 rounded-full bg-emerald-500 transition-all duration-500 group-hover:w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: Touch-Friendly Swiper EffectCards */}
      <div className="overflow-hidden px-4 py-2 md:hidden">
        <Swiper
          effect="cards"
          grabCursor
          autoplay={{ delay: 2800, disableOnInteraction: true }}
          pagination={{ clickable: true }}
          modules={[EffectCards, Autoplay, Pagination]}
          className="h-[360px] w-full max-w-[300px]"
        >
          {CAMPUS_PHOTOS.map((photo, idx) => (
            <SwiperSlide
              key={photo.label}
              className="relative overflow-hidden rounded-3xl border border-white/20 bg-[#090D16] shadow-2xl"
            >
              <img
                src={imgSrcs[idx]}
                alt={photo.label}
                loading="eager"
                decoding="async"
                onError={() => handleImgError(idx)}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <span className="inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {photo.tag}
                </span>
                <p className="font-display text-base font-bold text-white">
                  {photo.label}
                </p>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};