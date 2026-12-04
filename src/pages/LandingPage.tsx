import React from 'react';
import { HeroSection } from '../components/HomeSections/HeroSection';
import { FeatureCardsSection } from '../components/HomeSections/FeatureCardsSection';
import { PhotoGallerySection } from '../components/HomeSections/PhotoGallerySection';
import { StatsStripSection } from '../components/HomeSections/StatsStripSection';
import { LiveTrackerShowcase } from '../components/HomeSections/LiveTrackerShowcase';
import { GatePassShowcase } from '../components/HomeSections/GatePassShowcase';
import { CarpoolStackSection } from '../components/HomeSections/CarpoolStackSection';
import { TestimonialsMarquee } from '../components/HomeSections/TestimonialsMarquee';
import { FinalCTASection } from '../components/HomeSections/FinalCTASection';
import { Exploded3DShowcase } from '../components/Exploded3DShowcase';
import { ScrollStreetCanvas } from '../components/ScrollStreetCanvas';
import { EditorialChapters } from '../components/HomeSections/EditorialChapters';

export const LandingPage: React.FC = () => {
  return (
    <>
      <ScrollStreetCanvas />
      <div className="relative z-10 space-y-12 pb-16">
        {/* Section 2: Cinematic Hero with Scroll-Driven Buggy & 3D Device Stage */}
        <HeroSection />

        <EditorialChapters />

        {/* Section 3: 3D Tilt Feature Cards */}
        <FeatureCardsSection />

        {/* Section 4: Horizontal Scroll Campus Life Photo Gallery (GSAP Desktop / Swiper Mobile) */}
        <PhotoGallerySection />

        {/* Section 5: Animated CountUp Stats Strip */}
        <StatsStripSection />

        {/* Section 6: Live Ride Tracker Split Card + SVG Offset-Path Map */}
        <LiveTrackerShowcase />

        {/* Section 7: Gate Pass Boarding Pass Showcase */}
        <GatePassShowcase />

        {/* Section 8: Swipeable Tinder-Style Carpool Card Stack */}
        <CarpoolStackSection />

        {/* Section 9: Dual-Row Infinite Marquee Testimonials */}
        <TestimonialsMarquee />

        {/* Interactive Exploded 3D Architecture Stack */}
        <Exploded3DShowcase />

        {/* Section 10: Final CTA "Chalo Shuru Karte Hain" */}
        <FinalCTASection />
      </div>
    </>
  );
};