---
name: "BuggyRide Design System"
description: "Smart College Rides Tracker, Campus Carpool/Bike-Pool Network, and 15-Minute Parking Quick-Exit Gate Pass platform."
---

## Overview

BuggyRide blends crisp modern SaaS clarity with high-trust campus mobility. The interface feels fast, approachable, and reliable—designed for university students rushing between hostels, lecture halls, and outer parking lots, as well as campus gate security guards monitoring live exits in high-contrast dark mode.

The visual language pairs a breathable light-mode canvas (`#F8FAFC`) and pure white elevated cards (`#FFFFFF`) with 1px subtle slate borders (`#E2E8F0`) and 16px rounded corners. Electric Emerald (`#10B981`) signals active eco-rides and primary actions, Deep Midnight Slate (`#0F172A`) anchors navigation and the Guard Portal, Warm Amber (`#F59E0B`) drives the 15-minute Gate Pass countdown, and Coral Crimson (`#EF4444`) highlights the 1-Tap Campus SOS trigger.

## Colors

The color system preserves BuggyRide's exact brand tokens alongside contrast-verified light and dark surface roles for the student web app and the Dark Slate Guard Portal.

- **Electric Emerald (`#10B981`):** Brand primary for active rides, spare-helmet eco badges, and primary highlights. Paired with Deep Midnight Slate (`#0F172A`) text for crisp WCAG AA contrast, while `primary` (`#00885D`) pairs with `#FFFFFF` for solid white-label buttons.
- **Midnight Slate (`#0F172A`):** Secondary dark accent for headers, secondary CTAs, and the Guard Portal background.
- **Warm Amber (`#F59E0B`):** Alert and timer accent for the 15-minute Gate Pass countdown ring and Quick Exit Pass button.
- **Coral Crimson (`#EF4444`):** Emergency accent reserved strictly for the 1-Tap Campus SOS trigger and overdue (>15m) gate pass alerts.

```yaml
colors:
  electric-emerald: "#10B981"
  emerald-hover: "#059669"
  on-electric-emerald: "#0F172A"
  emerald-tint: "#ECFDF5"
  on-emerald-tint: "#065F46"
  midnight-slate: "#0F172A"
  on-midnight-slate: "#FFFFFF"
  warm-amber: "#F59E0B"
  on-warm-amber: "#0F172A"
  amber-tint: "#FFFBEB"
  on-amber-tint: "#92400E"
  coral-crimson: "#EF4444"
  on-coral-crimson: "#1C1C1C"
  crimson-tint: "#FEF2F2"
  on-crimson-tint: "#991B1B"
  light:
    primary: "#00885D"
    on-primary: "#060606"
    primary-container: "#BEFFDB"
    on-primary-container: "#002113"
    secondary: "#0F172A"
    on-secondary: "#FFFFFF"
    surface: "#F8FAFC"
    surface-card: "#FFFFFF"
    surface-subtle: "#F1F5F9"
    on-surface: "#0F172A"
    on-surface-muted: "#475569"
    outline: "#E2E8F0"
    outline-strong: "#CBD5E1"
  dark:
    primary: "#10B981"
    on-primary: "#0F172A"
    primary-container: "#003824"
    on-primary-container: "#6FFBBE"
    secondary: "#1E293B"
    on-secondary: "#F8FAFC"
    surface: "#090D16"
    surface-card: "#111827"
    surface-subtle: "#1E293B"
    on-surface: "#F8FAFC"
    on-surface-muted: "#94A3B8"
    outline: "#1F2937"
    outline-strong: "#334155"
```

## Typography

BuggyRide uses a three-font system: **Plus Jakarta Sans** for bold geometric headings, **Inter** for crisp UI copy and controls, and **JetBrains Mono** with tabular figures for 4-digit ride OTPs, QR pass IDs, and live countdown timers.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 1px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0.5px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
```

## Layout & Spacing

Desktop layouts use a centered max-width container (`1280px`) with `24px` horizontal page padding and a sticky `64px` glassmorphic top navigation bar. Cards sit on a 12-column CSS Grid with `24px` (`gutter-lg`) gaps between major panels and `16px` (`gutter-md`) internal card gaps. On mobile viewports (`< 768px`), multi-column grids collapse to single-column stacks and navigation condenses cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Cards rely on crisp 1px borders (`#E2E8F0` in light mode, `#334155` in dark mode) paired with soft, diffused ambient shadows (`0 4px 20px -2px rgba(15, 23, 42, 0.06)`). The global top navigation bar uses subtle translucent white glassmorphism (`backdrop-blur-md` with `bg-light-surface-card/90`). Floating UI preview cards and SOS/tracker overlays use slightly deeper diffused elevation without heavy drop shadows.

## Shapes

BuggyRide uses friendly, approachable geometry: `16px` (`rounded-lg`) for primary cards and containers, `12px` (`rounded-md`) for form inputs and inner panels, `8px` (`rounded`) for compact badges, and `9999px` (`rounded-full`) for navigation pills, status chips, and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hover and active states on buttons, pills, and ride cards transition color and subtle transform within `150ms`. Progress rings and live map markers animate smoothly without layout shift.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, helpful, student-friendly, and trustworthy. Avoid corporate jargon or fluff.
- **Capitalisation:** Title Case for navigation items and page titles; Sentence case for descriptions, form labels, and status messages.
- **Terminology:** Use "Gate Pass" (not "Exit Ticket"), "Ride Buddy" (not "Passenger"), "Spare Helmet" (not "Extra Gear"), and "Campus SOS" (not "Panic Button").
- **Numbers & units:** Always use `tabular-nums` for OTPs (`4829`), timers (`14:58`), currency (`₹40`), distances (`120m`), and CO2 metrics (`1,240 kg`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
