---
name: stunning-ui-motion
description: Orchestrate Lenis smooth scroll, GSAP ScrollTrigger, Framer Motion, Swiper, and GPU-composited Tailwind CSS v4 animations.
---

# Stunning UI & Motion Skill

Use this stack for cinematic, high-contrast web interfaces:
1. **Smooth Scroll & Progress:** Wrap the app in `SmoothScrollProvider` (`Lenis`) and display `ScrollProgress` at the top viewport edge.
2. **Scroll Choreography (GSAP):**
   - Register `ScrollTrigger` and wrap animations in `gsap.context(() => { ... }, containerRef)` with `ctx.revert()` cleanup.
   - Use GSAP horizontal scroll pinning only on desktop (`window.innerWidth >= 768`); switch to `Swiper` (`EffectCards`) on mobile touch viewports.
3. **Interactive Cards (`Tilt3DCard` & Framer Motion):**
   - Use `requestAnimationFrame` for 3D perspective tilt (`perspective(1000px) rotateX/Y`) on desktop and disable cursor tilt on touch devices.
   - Animate only GPU-composited properties (`transform`, `opacity`).
4. **Accessibility & QA:** Always respect `prefers-reduced-motion` and verify with `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
