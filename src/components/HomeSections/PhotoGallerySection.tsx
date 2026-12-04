import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCards, Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';
import 'swiper/css/pagination';

gsap.registerPlugin(ScrollTrigger);

const CAMPUS_PHOTOS = [
  {
    src: '/photos/ride-sharing-car-hailing-mobile-app-concept-orange-vehicle-city-background-smartphone-navigation-448162230.webp',
    label: 'Main Gate — Amrapali University',
    tag: 'GATE 1 CORRIDOR',
  },
  {
    src: '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp',
    label: 'Buggy Wala on duty 🛺',
    tag: 'LIVE TRACKING',
  },
  {
    src: '/photos/original-58b34ddfc9c5e86c2bdb29113f979c04.webp',
    label: 'Chalo saath mein!',
    tag: 'SPARE HELMET POOL',
  },
  {
    src: '/photos/original-625844c5b4ac94892166301ec6bf2057.webp',
    label: 'Late night ride back',
    tag: 'SOS PROTECTED',
  },
  {
    src: '/photos/original-e47be4a6d5ef29f92d487809d04c13b8.webp',
    label: 'Gate pass in 15 mins ⚡',
    tag: 'QR QUICK EXIT',
  },
  {
    src: '/photos/2d3533255431201.Y3JvcCwxMzA5LDEwMjQsMCww.webp',
    label: 'Morning first ride',
    tag: 'HALDWANI EXPRESS',
  },
];

export const PhotoGallerySection: React.FC = () => {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof window === 'undefined' || window.innerWidth < 768) return;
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
            Campus Life Gallery
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC] mt-1">
            Rolling through Amrapali &amp; Haldwani
          </h2>
        </div>
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 hidden md:inline">
          Scroll down to glide sideways &rarr;
        </span>
      </div>

      {/* Desktop: GSAP Horizontal Scroll Scrub */}
      <div ref={galleryRef} className="hidden md:block overflow-hidden rounded-3xl">
        <div ref={trackRef} className="flex gap-5 py-2">
          {CAMPUS_PHOTOS.map((photo) => (
            <div
              key={photo.label}
              className="campus-photo-panel relative w-[62vw] max-w-[680px] h-[420px] rounded-3xl overflow-hidden shrink-0 border border-[#E2E8F0] dark:border-slate-800 shadow-xl group"
            >
              <img
                src={photo.src}
                alt={photo.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {photo.tag}
                </span>
                <p className="font-display font-bold text-xl text-white">
                  {photo.label}
                </p>
                <div className="w-16 h-1 rounded-full bg-emerald-500 group-hover:w-32 transition-all duration-500" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: Touch-Friendly Swiper EffectCards */}
      <div className="md:hidden px-4 py-2 overflow-hidden">
        <Swiper
          effect="cards"
          grabCursor
          autoplay={{ delay: 2800, disableOnInteraction: true }}
          pagination={{ clickable: true }}
          modules={[EffectCards, Autoplay, Pagination]}
          className="w-full max-w-[300px] h-[360px]"
        >
          {CAMPUS_PHOTOS.map((photo) => (
            <SwiperSlide
              key={photo.label}
              className="rounded-3xl overflow-hidden border border-white/20 shadow-2xl relative bg-[#090D16]"
            >
              <img src={photo.src} alt={photo.label} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300">
                  {photo.tag}
                </span>
                <p className="font-display font-bold text-base text-white">{photo.label}</p>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};
