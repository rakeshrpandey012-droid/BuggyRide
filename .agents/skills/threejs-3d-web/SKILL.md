---
name: threejs-3d-web
description: Build React 19 + Three.js WebGL 3D scenes with studio lighting, pointer-follow camera, prefers-reduced-motion support, and clean GPU disposal.
---

# Three.js 3D Web Skill

When building 3D web experiences in this repository:
1. **React 19 Safety:** Use `three` directly with a `ref` container inside `useEffect` (or check WebGL support in a lazy `useState` initializer — never call `setState` synchronously inside `useEffect`).
2. **Studio Lighting & Palette:** Pair `AmbientLight` with emerald (`#10B981`) and warm amber (`#F59E0B`) `PointLight`s against deep obsidian (`#090D16` / `#0A0F1E`) surfaces.
3. **Performance & Cleanup:**
   - Cap pixel ratio: `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))`.
   - Always cancel `requestAnimationFrame`, remove `resize` / `pointermove` listeners, call `renderer.dispose()`, and remove the canvas element on unmount.
   - Respect `window.matchMedia('(prefers-reduced-motion: reduce)').matches` by rendering a static frame instead of continuous rotation.
4. **Bundle Splitting:** Keep `three` isolated in `vite.config.ts` `manualChunks` (`if (id.includes('node_modules/three')) return 'three'`) and lazy-load heavy 3D routes when possible.
