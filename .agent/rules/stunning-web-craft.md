---
trigger: always_on
---

# Stunning Web Craft Rules

1. **Anti-Generic Mandate**
   - Never produce default template layouts, flat uninspired cards, or cliché boilerplate hero sections.
   - Every section must have intentional visual hierarchy, custom surface depth, and purposeful focal points.

2. **Typography & Color**
   - Pair expressive display typography (`Space Grotesk` / `Plus Jakarta Sans`) with crisp body fonts (`Inter`) and tabular monospace (`JetBrains Mono`) for metrics, countdowns, and IDs.
   - Enforce high-contrast WCAG-compliant color tokens across both Light (`#F8FAFC`) and Dark (`#090D16` / `#0A0F1E`) modes, with subtle specular top-edge rim highlights (`border-t border-white/80 dark:border-white/10`).

3. **Motion & Tactile Polish**
   - Orchestrate purposeful scroll choreography, staggered card reveals, spring physics, and 3D perspective micro-interactions using GPU-composited properties (`transform`, `opacity`) via GSAP, Framer Motion, or CSS transitions.
   - Always respect `@media (prefers-reduced-motion: reduce)` and disable heavy 3D cursor tilt on touch/mobile viewports.

4. **Visual Verification**
   - Never mark a UI task complete until verified with `npx tsc --noEmit`, `npm run lint`, `npm run build`, and visually inspected across desktop (`1440px`) and mobile (`360px`–`375px`) viewports in the browser with zero horizontal overflow.
