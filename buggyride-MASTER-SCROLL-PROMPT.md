# 🛺 BuggyRide — MASTER PROMPT: Scroll Theme, Cards, Photos & Effects
# "Buggy Wala — Seat Khali Hai, Saath Chalo!"
# Paste this ENTIRE prompt into GitHub Copilot Chat / Cursor / Windsurf

---

## 🎯 PROJECT BRIEF

This is **BuggyRide** — a campus mobility app for Amrapali University, Haldwani.
Tagline: **"Buggy Wala — Seat Khali Hai, Saath Chalo!"**
Brand color: `#10B981` (emerald green)
Vibe: Desi + Modern + Fun + Fast. Think Zomato energy meets campus culture.

We want a **complete scroll-driven cinematic experience** — every section of the page
comes alive as the user scrolls. Cards flip, photos slide, text bursts in, the buggy drives.

---

## 📦 INSTALL THESE FIRST

```bash
npm install gsap @gsap/react              # Master scroll animations
npm install framer-motion                  # Card animations & gestures
npm install lenis                          # Smooth scroll (butter smooth)
npm install canvas-confetti               # Celebration bursts
npm install react-intersection-observer   # Trigger animations on scroll
npm install swiper                         # Touch-friendly photo carousels
npm install react-countup                 # Animated number counters
npm install @splinetool/react-spline      # (optional) 3D buggy model
```

---

## 🌊 SECTION 1 — SMOOTH SCROLL SETUP (Do This First)

```jsx
// src/main.jsx — wrap entire app with Lenis smooth scroll
import Lenis from 'lenis'
import { useEffect } from 'react'

function SmoothScrollProvider({ children }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => lenis.destroy()
  }, [])

  return children
}
```

---

## 🎬 SECTION 2 — HERO: CINEMATIC SCROLL INTRO

```jsx
// Hero section — full viewport, scroll-triggered buggy drives across screen

// LAYOUT:
// - Dark background #0A0F1E with animated moving dot-grid pattern
// - Headline fades + scales in on load:
//     Line 1: "🛺 Buggy Wala" — large, bold, Space Grotesk
//     Line 2: "Seat Khali Hai," — medium, emerald green
//     Line 3: "Saath Chalo!" — largest, white, with a shimmer sweep
// - Subtext: "Amrapali University's smartest way to ride"
// - Two CTA buttons: [🛺 Book a Seat] [🎫 Get Gate Pass]
//   Both buttons have: shimmer sweep on hover + scale 1.05 + green glow shadow
// - Bottom: animated scroll indicator (bouncing arrow + "Scroll to explore")

// BACKGROUND ANIMATION:
// CSS animated dot grid — dots pulse subtly:
const dotGridCSS = `
  background-image: radial-gradient(circle, rgba(16,185,129,0.15) 1px, transparent 1px);
  background-size: 32px 32px;
  animation: gridPulse 4s ease-in-out infinite;
`

// BUGGY SCROLL ANIMATION (GSAP):
// As user scrolls past hero, a buggy SVG/emoji drives from LEFT to RIGHT
// across a road stripe at the bottom of the hero section
// Use GSAP ScrollTrigger:
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

// In useEffect:
gsap.to('.hero-buggy', {
  x: '100vw',
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero-section',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.5, // buggy moves WITH scroll, perfectly synced
  }
})

// Also pin the hero text while buggy drives:
gsap.timeline({
  scrollTrigger: {
    trigger: '.hero-section',
    start: 'top top',
    end: '+=600',
    pin: true,
    scrub: true,
  }
}).from('.hero-title', { y: 60, opacity: 0, stagger: 0.2 })
```

---

## 🃏 SECTION 3 — FEATURE CARDS (Scroll-Triggered Flip & Slide)

```jsx
// Three main feature cards in a row:
// Card 1: 🛺 Smart Ride Tracker  (emerald #10B981)
// Card 2: 🏍️ Spare Helmet Carpool (indigo #6366F1)
// Card 3: 🎫 15-Min Gate Pass   (amber #F59E0B)

// CARD DESIGN — Glassmorphism style:
const cardStyle = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '24px',
  padding: '32px',
}

// CARD ENTRANCE ANIMATION:
// Cards come from BOTTOM, staggered, as section scrolls into view
// Use framer-motion variants:
const cardVariants = {
  hidden: { y: 80, opacity: 0, rotateX: 15 },
  visible: (i) => ({
    y: 0,
    opacity: 1,
    rotateX: 0,
    transition: { delay: i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }
  })
}

// CARD HOVER — 3D tilt effect:
// On mouseMove, calculate cursor position relative to card center
// Apply: transform: `perspective(1000px) rotateX(${tiltY}deg) rotateY(${tiltX}deg)`
// Add: a moving gradient "light" that follows the cursor inside the card

function TiltCard({ children, accentColor }) {
  const ref = useRef()
  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    ref.current.style.transform =
      `perspective(1000px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale(1.03)`
    // Move the light gradient:
    ref.current.style.setProperty('--mouse-x', `${(x + 0.5) * 100}%`)
    ref.current.style.setProperty('--mouse-y', `${(y + 0.5) * 100}%`)
  }
  const handleMouseLeave = () => {
    ref.current.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale(1)'
  }
  return (
    <div ref={ref} className="tilt-card" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      {/* Pseudo-element ::before does the moving light using CSS var(--mouse-x/y) */}
      {children}
    </div>
  )
}
```

---

## 📸 SECTION 4 — PHOTO SECTION: HORIZONTAL SCROLL GALLERY

```jsx
// "Campus Life" photo section — HORIZONTAL SCROLL strip
// As user scrolls DOWN, the photos scroll SIDEWAYS (cinematic effect)

// Photos to use (replace with real Amrapali University photos):
const campusPhotos = [
  { src: '/photos/campus-gate.jpg',    label: 'Main Gate — Amrapali University' },
  { src: '/photos/buggy-ride.jpg',     label: 'Buggy Wala on duty 🛺' },
  { src: '/photos/students-carpool.jpg', label: 'Chalo saath mein!' },
  { src: '/photos/hostel-road.jpg',    label: 'Late night ride back' },
  { src: '/photos/parking-area.jpg',   label: 'Gate pass in 15 mins ⚡' },
  { src: '/photos/campus-sunrise.jpg', label: 'Morning first ride' },
]
// Use placeholder images from: https://picsum.photos/800/600?random=N until real photos available

// HORIZONTAL SCROLL IMPLEMENTATION (GSAP scrub):
useEffect(() => {
  const panels = gsap.utils.toArray('.photo-panel')
  gsap.to(panels, {
    xPercent: -100 * (panels.length - 1),
    ease: 'none',
    scrollTrigger: {
      trigger: '.photo-gallery',
      pin: true,
      scrub: 1,
      end: () => `+=${document.querySelector('.photo-gallery').offsetWidth * (panels.length - 1)}`,
      snap: 1 / (panels.length - 1),
    }
  })
}, [])

// Each photo panel:
// - Full-height card with photo as background (object-fit: cover)
// - Bottom label slides up on scroll position (parallax offset)
// - Vignette gradient overlay (bottom 40% dark → transparent)
// - On "active" panel: label text scales up, emerald underline draws in

// PHOTO CARD STYLING:
const photoPanelStyle = `
  .photo-panel {
    width: 70vw;
    height: 80vh;
    border-radius: 24px;
    overflow: hidden;
    flex-shrink: 0;
    position: relative;
  }
  .photo-panel img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.1); /* will parallax shift slightly */
  }
  .photo-label {
    position: absolute;
    bottom: 32px;
    left: 32px;
    font-size: 1.5rem;
    font-weight: 700;
    color: white;
    transform: translateY(20px);
    opacity: 0;
    transition: all 0.5s ease;
  }
  .photo-panel.active .photo-label {
    transform: translateY(0);
    opacity: 1;
  }
`

// SWIPER FALLBACK for mobile (touch swipe):
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCards, Autoplay, Pagination } from 'swiper/modules'
// Use EffectCards on mobile — cards fan out like a deck
```

---

## 🔢 SECTION 5 — STATS COUNTER STRIP (Scroll-Triggered Count-Up)

```jsx
// Full-width dark strip with 4 animated counters
// Numbers count up when section enters viewport

const stats = [
  { number: 2847, label: 'Rides Tracked',    suffix: '+', icon: '🛺' },
  { number: 491,  label: 'Helmets Shared',   suffix: '+', icon: '🏍️' },
  { number: 1203, label: 'Gate Passes Used', suffix: '+', icon: '🎫' },
  { number: 15,   label: 'Minutes Max Wait', suffix: ' min', icon: '⚡' },
]

// Use react-countup with useInView:
import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'

function StatItem({ number, label, suffix, icon }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 })
  return (
    <div ref={ref} className="stat-item">
      <span className="stat-icon">{icon}</span>
      {inView && (
        <CountUp
          end={number}
          duration={2.5}
          suffix={suffix}
          separator=","
          className="stat-number" // style: 4rem, bold, emerald green
        />
      )}
      <p className="stat-label">{label}</p>
    </div>
  )
}

// Background: subtle animated gradient that shifts slowly
// border-top and border-bottom: 1px solid rgba(16,185,129,0.3)
```

---

## 🛺 SECTION 6 — LIVE RIDE TRACKER CARD (Hero Feature Card)

```jsx
// Big section — split layout (left: info, right: animated map)

// LEFT SIDE:
// - Badge: "🟢 LIVE" with pulsing green dot
// - Headline: "Track Your Buggy in Real Time"
// - Subtext: "Know exactly when the buggy leaves, arrives, and how full it is"
// - Feature list with animated checkmarks that draw in one by one:
//   ✓ Live ETA countdown
//   ✓ Seat availability display
//   ✓ Route visualization
//   ✓ Arrival notification
// - CTA: [🛺 Track Now →]

// RIGHT SIDE — Animated Campus Map (SVG):
// Draw a simplified SVG map of campus with:
// - Roads as <path> elements (stroke: rgba(255,255,255,0.15))
// - Key locations as labeled dots: Main Gate, Hostel Block, Library, Canteen, Parking
// - Buggy as an animated SVG group that follows a <path> using:
//   animation: moveAlongPath 8s linear infinite;
//   offset-path: path('M 50,200 Q 150,100 250,150 T 450,100'); /* campus road path */
//   offset-rotate: auto; /* buggy faces direction of travel */

// Map card styling:
// - border-radius: 20px
// - background: rgba(16,185,129,0.05)
// - border: 1px solid rgba(16,185,129,0.2)
// - inner glow: box-shadow: inset 0 0 60px rgba(16,185,129,0.05)

// BUGGY on map:
// - Emoji 🛺 in a white circle with green ring
// - Green pulsing ring: 3 concentric circles, staggered animation-delay
// - As buggy "passes" each stop, stop dot briefly glows green + shows ETA

// ETA COUNTDOWN displayed below map:
// "Arriving at Hostel Block in: 03:24" — ticking down with setInterval
```

---

## 🎫 SECTION 7 — GATE PASS SHOWCASE (The Boarding Pass Card)

```jsx
// Center-aligned section with the gate pass shown as a physical card
// Card flips on scroll (GSAP rotateY from 180 → 0 as section enters)

// FRONT OF CARD:
// - Torn-edge SVG clipPath at top and bottom (like a real ticket)
// - Header: "AMRAPALI UNIVERSITY — QUICK EXIT PASS"
// - Large text: "15:00" with circular countdown ring behind it
// - QR code (use qrcode.react with value="BUGGYRIDE-PASS-DEMO-2024")
// - Student name placeholder, vehicle number field
// - Bottom strip: "Valid for single exit • No re-entry"
// - Color: white card on dark background

// BACK OF CARD (shown after flip):
// - University logo
// - Barcode
// - Instructions in Hindi + English
// - "Issued by BuggyRide System"

// CARD FLIP ANIMATION:
gsap.fromTo('.pass-card',
  { rotateY: 180, opacity: 0 },
  {
    rotateY: 0,
    opacity: 1,
    duration: 1.2,
    ease: 'back.out(1.2)',
    scrollTrigger: {
      trigger: '.pass-section',
      start: 'top 60%',
    }
  }
)

// Add: laser scan line sweeping over QR code
// CSS keyframe: .scan-line { animation: scan 2s ease-in-out infinite }
// @keyframes scan { 0%,100% { top: 10% } 50% { top: 90% } }

// Countdown ring: SVG circle, stroke-dashoffset animates from full to 0 over 15 min
// Color transitions via CSS custom property:
// >5min → stroke: #10B981 (green)
// 2-5min → stroke: #F59E0B (amber)  
// <2min → stroke: #EF4444 (red) + screen pulse animation
```

---

## 🏍️ SECTION 8 — CARPOOL CARDS (Swipeable Stack)

```jsx
// Tinder-style card stack showing available carpool rides
// Cards fan out behind each other, top card is swipeable

const carpoolRides = [
  { rider: 'Priya S.', from: 'Hostel A', to: 'Main Gate', time: '8:15 AM', helmet: true,  seats: 1 },
  { rider: 'Rahul M.', from: 'Canteen',  to: 'Parking',   time: '8:30 AM', helmet: false, seats: 1 },
  { rider: 'Anjali K.', from: 'Library', to: 'Gate 2',    time: '9:00 AM', helmet: true,  seats: 2 },
]

// CARD DESIGN:
// - 320px × 420px card (like a real card)
// - Photo placeholder: colored gradient + initials avatar (top half)
// - Info section (bottom half): name, route, time, helmet badge, seats
// - Helmet badge: green pill "🪖 Helmet" with wobble animation
// - Route: "Hostel A → Main Gate" with arrow

// DRAG-TO-SWIPE with framer-motion:
import { motion, useMotionValue, useTransform } from 'framer-motion'

function CarpoolCard({ ride, onSwipeLeft, onSwipeRight }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-150, 150], [-20, 20])
  const opacity = useTransform(x, [-150, 0, 150], [0, 1, 0])

  // Green "JOIN" overlay appears when swiping right:
  const joinOpacity = useTransform(x, [0, 100], [0, 1])
  // Red "SKIP" overlay appears when swiping left:
  const skipOpacity = useTransform(x, [-100, 0], [1, 0])

  return (
    <motion.div
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 100) onSwipeRight()  // JOIN
        if (info.offset.x < -100) onSwipeLeft()  // SKIP
      }}
      className="carpool-card"
    >
      <motion.div className="join-overlay" style={{ opacity: joinOpacity }}>✅ JOIN!</motion.div>
      <motion.div className="skip-overlay" style={{ opacity: skipOpacity }}>❌ Skip</motion.div>
      {/* card content */}
    </motion.div>
  )
}

// ON MATCH (swipe right): 
// - canvas-confetti burst in green + indigo colors
// - Toast notification: "🎉 Ride request sent to Priya!"
// - Card flies off right with rotation

// BEHIND active card: 2 more cards, scaled down, offset upward
// .card-behind-1 { transform: scale(0.95) translateY(-10px) }
// .card-behind-2 { transform: scale(0.90) translateY(-20px) }
```

---

## ✨ SECTION 9 — TESTIMONIALS: MARQUEE SCROLL STRIP

```jsx
// Infinite horizontal scrolling testimonial ticker — TWO ROWS, opposite directions
// Row 1 scrolls LEFT, Row 2 scrolls RIGHT

const testimonials = [
  { text: "Yaar itna useful app! Gate pass mein 2 min laga 🔥", name: "Arjun, CSE 3rd Year" },
  { text: "Buggy ka wait khatam. Finally track kar sakte hain!", name: "Sneha, BBA 2nd Year" },
  { text: "Helmet sharing is genius. Ek banda helmet laata hai, dono jaate hain 😂", name: "Dev, ME 4th Year" },
  { text: "15 minute gate pass literally saved my parking fine", name: "Priya, BCA 1st Year" },
  { text: "Scroll experience is 🔥🔥 best campus app ever", name: "Mohit, MBA" },
  { text: "Saath chalo wala concept bahut smart hai ngl", name: "Riya, B.Pharm 3rd Year" },
]

// CSS marquee animation:
const marqueeCSS = `
  .marquee-track {
    display: flex;
    gap: 24px;
    animation: marquee 25s linear infinite;
    width: max-content;
  }
  .marquee-track.reverse { animation-direction: reverse; }
  @keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
  .marquee-wrapper:hover .marquee-track { animation-play-state: paused; }
`

// Each testimonial card:
// - Glassmorphism card, 280px wide
// - Quote in Hindi/English mixed (authentic desi voice!)
// - Name + course + year below
// - Star rating (5 stars, emerald colored)
// - Subtle: left border 3px solid #10B981
```

---

## 🌟 SECTION 10 — FINAL CTA: "Chalo Shuru Karte Hain"

```jsx
// Full-viewport final section — dark, dramatic, immersive

// CENTER CONTENT:
// - Large emoji: 🛺 (animates in with a "bounce drop" from top)
// - Headline (massive, 5-6rem): "Chalo Shuru Karte Hain"
// - Subtext: "Join 2,800+ students already riding smarter at Amrapali"
// - Two big CTA buttons:
//   [🛺 Book My First Ride] — solid emerald, shimmer on hover
//   [🎫 Generate Gate Pass] — outlined, white text
// - Below buttons: app store badges (mockup if not on store yet)

// BACKGROUND: 
// Animated particles — small dots float upward slowly (like fireflies on campus night)
// Use: simple canvas particle system or CSS bubbles

// CONFETTI on CTA click:
import confetti from 'canvas-confetti'
const handleCTAClick = () => {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#10B981', '#6366F1', '#F59E0B', '#ffffff'],
  })
}

// SCROLL-TRIGGERED entrance:
// All elements stagger in from bottom using GSAP timeline
gsap.timeline({
  scrollTrigger: { trigger: '.cta-section', start: 'top 70%' }
})
.from('.cta-emoji', { y: -100, opacity: 0, bounce: 0.4, duration: 1 })
.from('.cta-headline', { y: 40, opacity: 0, duration: 0.8 }, '-=0.5')
.from('.cta-buttons', { y: 30, opacity: 0, stagger: 0.2 }, '-=0.4')
```

---

## 🎨 GLOBAL CSS VARIABLES & DESIGN TOKENS

```css
:root {
  /* Colors */
  --brand-green: #10B981;
  --brand-green-glow: rgba(16, 185, 129, 0.4);
  --brand-indigo: #6366F1;
  --brand-amber: #F59E0B;
  --brand-red: #EF4444;
  --bg-dark: #0A0F1E;
  --bg-card: rgba(255, 255, 255, 0.05);
  --border-glass: rgba(255, 255, 255, 0.1);
  --text-primary: #FFFFFF;
  --text-secondary: rgba(255, 255, 255, 0.6);

  /* Typography */
  --font-display: 'Space Grotesk', sans-serif;
  --font-body: 'Inter', sans-serif;

  /* Shadows */
  --glow-green: 0 0 30px rgba(16, 185, 129, 0.3);
  --glow-green-strong: 0 0 60px rgba(16, 185, 129, 0.5);
  --shadow-card: 0 25px 50px rgba(0, 0, 0, 0.5);
}

/* Glassmorphism card base */
.glass-card {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--border-glass);
  border-radius: 24px;
}

/* Shimmer button effect */
.btn-primary {
  position: relative;
  overflow: hidden;
  background: var(--brand-green);
  color: white;
  padding: 14px 28px;
  border-radius: 50px;
  font-weight: 700;
  transition: transform 0.2s, box-shadow 0.2s;
}
.btn-primary::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -60%;
  width: 40%;
  height: 200%;
  background: rgba(255,255,255,0.3);
  transform: skewX(-20deg);
  transition: left 0.5s;
}
.btn-primary:hover::after { left: 120%; }
.btn-primary:hover {
  transform: scale(1.05);
  box-shadow: var(--glow-green-strong);
}

/* Pulsing live dot */
.live-dot {
  width: 10px; height: 10px;
  background: var(--brand-green);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 var(--brand-green-glow); }
  50% { box-shadow: 0 0 0 10px transparent; }
}

/* Smooth section transitions */
section { overflow: hidden; }

/* Scroll progress bar at top of page */
.scroll-progress {
  position: fixed;
  top: 0; left: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--brand-green), var(--brand-indigo));
  transform-origin: left;
  z-index: 999;
  /* width controlled by JS: document.querySelector('.scroll-progress').style.width = scrollPercent + '%' */
}

/* Import fonts */
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
```

---

## 📱 MOBILE OPTIMIZATIONS

```jsx
// All GSAP horizontal scroll sections → Swiper on mobile (< 768px)
// Detect: const isMobile = window.innerWidth < 768

// Mobile-specific:
// - Cards stack vertically instead of grid
// - Photo gallery uses touch-swipe Swiper instead of scroll-scrub
// - Carpool card stack still works (touch drag via framer-motion)
// - Gate pass card: no flip animation, just fade in
// - Reduce animation complexity: 
//   @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
// - Bottom navigation bar on mobile: 🛺 Rides | 🏍️ Carpool | 🎫 Pass | 👤 Profile

// PWA-ready bottom nav:
const navItems = [
  { icon: '🛺', label: 'Rides',   path: '/tracker' },
  { icon: '🏍️', label: 'Carpool', path: '/carpool' },
  { icon: '🎫', label: 'Pass',    path: '/gate-pass' },
  { icon: '👤', label: 'Me',      path: '/profile' },
]
// Active tab: green indicator dot + slight scale up
// Tab switch: slide transition between pages (framer-motion AnimatePresence)
```

---

## 🗂️ FILE STRUCTURE TO CREATE

```
src/
├── components/
│   ├── Hero/
│   │   ├── HeroSection.jsx       ← cinematic intro + buggy drive
│   │   └── BuggyAnimation.jsx    ← SVG buggy on offset-path
│   ├── Features/
│   │   ├── FeatureCards.jsx      ← 3D tilt cards, staggered entrance
│   │   └── TiltCard.jsx          ← reusable 3D card
│   ├── Gallery/
│   │   ├── PhotoGallery.jsx      ← GSAP horizontal scroll
│   │   └── PhotoPanel.jsx        ← individual photo panel
│   ├── Stats/
│   │   └── StatsStrip.jsx        ← count-up numbers
│   ├── RideTracker/
│   │   ├── TrackerSection.jsx    ← split layout
│   │   └── CampusMap.jsx         ← animated SVG map
│   ├── GatePass/
│   │   ├── PassSection.jsx       ← showcase section
│   │   └── PassCard.jsx          ← flipping boarding pass
│   ├── Carpool/
│   │   ├── CarpoolSection.jsx    ← swipeable card stack
│   │   └── CarpoolCard.jsx       ← individual swipeable card
│   ├── Testimonials/
│   │   └── MarqueeStrip.jsx      ← infinite scroll testimonials
│   ├── CTA/
│   │   └── FinalCTA.jsx          ← "Chalo Shuru Karte Hain"
│   └── Layout/
│       ├── Navbar.jsx            ← glass navbar, hides on scroll down
│       ├── BottomNav.jsx         ← mobile bottom navigation
│       └── ScrollProgress.jsx    ← top progress bar
├── hooks/
│   ├── useSmoothScroll.js        ← Lenis setup
│   ├── useScrollProgress.js      ← progress bar %
│   ├── useTilt.js                ← 3D card tilt
│   └── useGSAP.js                ← GSAP ScrollTrigger helpers
├── lib/
│   └── animations.js             ← shared GSAP timelines
├── styles/
│   ├── globals.css               ← CSS variables, fonts, base
│   ├── animations.css            ← keyframes, marquee, scan
│   └── glass.css                 ← glassmorphism utilities
└── pages/ (or App.jsx with sections)
    └── Home.jsx                  ← orchestrates all sections in order
```

---

## ✅ IMPLEMENTATION ORDER (Follow This Exactly)

```
Step 1:  Install all packages (npm install list above)
Step 2:  Set up Lenis smooth scroll in main.jsx
Step 3:  Set up global CSS variables and fonts in globals.css
Step 4:  Build Navbar with glass effect + scroll hide/show
Step 5:  Build HeroSection with buggy animation + GSAP pin
Step 6:  Build FeatureCards with 3D tilt + scroll entrance
Step 7:  Build PhotoGallery horizontal scroll (GSAP scrub)
Step 8:  Build StatsStrip with CountUp
Step 9:  Build TrackerSection with animated SVG campus map
Step 10: Build PassSection with flip card + countdown + QR + scan laser
Step 11: Build CarpoolSection with swipe cards + confetti match
Step 12: Build MarqueeStrip testimonials (2 rows, opposite direction)
Step 13: Build FinalCTA with particle background + confetti button
Step 14: Add BottomNav for mobile
Step 15: Add ScrollProgress bar
Step 16: Test all GSAP ScrollTriggers, fix any pinning issues
Step 17: Test on mobile, replace GSAP horizontal with Swiper
Step 18: Lighthouse audit → fix performance issues
Step 19: Deploy to Vercel
```

---

## 🐛 ALSO FIX THE CURRENT CRASH

```jsx
// In src/main.jsx, wrap everything:
import { ErrorBoundary } from 'react-error-boundary'

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div style={{ 
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0A0F1E', color: 'white', textAlign: 'center', padding: '32px'
    }}>
      <div style={{ fontSize: '4rem' }}>🛺</div>
      <h1 style={{ color: '#10B981', fontSize: '2rem', margin: '16px 0' }}>Buggy temporarily offline</h1>
      <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>
        {error?.message || 'Something went wrong. Your data is safe.'}
      </p>
      <button onClick={resetErrorBoundary} style={{
        background: '#10B981', color: 'white', border: 'none',
        padding: '12px 32px', borderRadius: '50px', fontSize: '1rem',
        fontWeight: '700', cursor: 'pointer'
      }}>
        🔄 Retry
      </button>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
    <SmoothScrollProvider>
      <App />
    </SmoothScrollProvider>
  </ErrorBoundary>
)
```

---

*🛺 BuggyRide Master Prompt — Generated December 2026*
*"Seat Khali Hai, Saath Chalo!" — Make Amrapali University ride in style.*
