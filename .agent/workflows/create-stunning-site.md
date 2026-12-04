---
description: 4-stage autonomous web studio workflow using gsd-core, Zoo-Code, Ralph Loop, and CodeRabbit
---

# Create Stunning Site Workflow

1. **Stage 1 — Spec & Architecture (`gsd-core`)**
   - Run `/gsd-new-project` or `/gsd-onboard` to break the website vision into crisp technical specs, design tokens, and atomic stories inside `ralph/prd.json`.

2. **Stage 2 — Multi-Agent Execution (`Zoo-Code`)**
   - Use Zoo-Code orchestration to coordinate UI architecture, interactive 3D/scroll motion components (GSAP, Lenis, Framer Motion, Swiper), and responsive Tailwind CSS v4 styling.

3. **Stage 3 — Autonomous Loop (`Ralph Loop`)**
   - Run `./ralph/ralph.ps1` (Windows PowerShell) or `./ralph/ralph.sh` (Unix/WSL Bash) until TypeScript (`npx tsc --noEmit`), lint (`npm run lint`), production build (`npm run build`), and browser viewport checks pass for every story in `ralph/prd.json`.

4. **Stage 4 — Review Gate (`CodeRabbit`)**
   - Run CodeRabbit review (IDE extension or `coderabbit review --plain` / PR auto-review via `.coderabbit.yaml`) to catch edge cases, React 19 anti-patterns, Core Web Vitals / animation performance issues, and accessibility gaps before final delivery.
