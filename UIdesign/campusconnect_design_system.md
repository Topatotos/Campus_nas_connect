---
name: "CampusConnect Design System"
description: "A crisp, student-centric academic event discovery and registration system built on an 8px grid with vibrant Violet (#6D5EF8) accents on a clean Light Slate (#F8FAFC) canvas."
---

## Overview

CampusConnect is a modern, clean campus event discovery and registration web application designed for university students. It balances approachable academic warmth with crisp utility: generous whitespace, scannable event cards, clear capacity indicators, and unambiguous registration states. The interface uses a **Corporate / Modern** light-mode aesthetic anchored by Dark Navy typography on a Light Slate canvas, with Violet reserved for primary actions and semantic Emerald Green and Coral reserved strictly for registration status and capacity warnings.

## Colors

The palette preserves the exact CampusConnect brand and semantic tokens across a light-mode-first surface hierarchy:

- **Primary (`#6D5EF8`):** Brand Violet for primary calls to action, active navigation indicators, and interactive focus states.
- **Background & Surfaces (`#F8FAFC` / `#FFFFFF`):** Light Slate page background (`surface`) paired with crisp white elevated cards (`surface-container-lowest`) and subtle slate dividers (`outline-variant`).
- **Typography Ink (`#111827` / `#475569`):** High-contrast Dark Navy (`on-surface`) for headings and primary labels, paired with Slate (`on-surface-variant`) for metadata, dates, and descriptions.
- **Semantic Status (`#10B981` / `#F97360`):** Emerald Green (`success`) communicates confirmed registration and open availability; Coral (`coral`) communicates full-capacity warnings and urgent alerts.

```yaml
colors:
  primary: "#6D5EF8"
  on-primary: "#FFFFFF"
  primary-hover: "#5543DF"
  primary-container: "#E4DFFF"
  on-primary-container: "#140067"
  surface: "#F8FAFC"
  on-surface: "#111827"
  on-surface-variant: "#475569"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F1F5F9"
  surface-container: "#E2E8F0"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  success: "#10B981"
  on-success: "#393939"
  success-container: "#D1FAE5"
  on-success-container: "#065F46"
  coral: "#F97360"
  on-coral: "#111827"
  coral-container: "#FFEDEA"
  on-coral-container: "#93000A"
  disabled: "#E2E8F0"
  on-disabled: "#5B697E"
```

## Typography

**Red Hat Text** brings geometric clarity and approachable character to page titles and card headings, while **Radio Canada Big** provides open, highly legible body copy and metadata. **Spline Sans Mono** is used for technical identifiers, seat counts, and timestamps with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

CampusConnect uses a **Fixed-Max-Width Fluid Grid** (`max-w-7xl`, 1280px) on desktop with a 3-column event card grid that collapses cleanly to 2 columns on tablet (`md:`) and 1 column on mobile. Every spacing token adheres strictly to an **8px grid** (`8px`, `16px`, `24px`, `32px`), with `4px` reserved for tight inline icon-to-label micro-gaps.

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

Hierarchy relies on **low-contrast outlines** and subtle tonal separation rather than heavy drop shadows. White cards (`surface-container-lowest`) sit on the Light Slate canvas (`surface`) with a crisp `1px` `outline-variant` border (`#E2E8F0`) and a gentle hover lift (`shadow-sm`). Sticky navigation bars use a solid white surface with a `1px` bottom border (`outline-variant`) and no backdrop blur.

## Shapes

Corner radii follow a strict two-tier functional rule: **12px (`rounded-md`)** for all cards, banners, and confirmation containers; **8px (`rounded`)** for buttons, inputs, and interactive controls; and **9999px (`rounded-full`)** for filter chips, status pills, and user email badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and crisp. Hover and focus transitions on buttons, filter chips, and cards complete in `150ms` using `ease-out`, animating only color, border, and subtle `transform` properties. Nothing loops or animates purely for decoration, and `prefers-reduced-motion` is respected.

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
```

## Voice & Content Strategy

- **Tone of voice:** Welcoming, clear, and campus-smart—concise event details without marketing fluff.
- **Capitalisation:** Title Case for event names, navigation links, and primary buttons (`Explore Events`, `Register Now`, `View Details`); Sentence case for descriptions, search placeholders, and status messages (`Registration is full`).
- **Numbers & Dates:** Consistent short month format (`Apr 12, 2025` or `12 Nov`), `12-hour` times (`5:00 PM`), and explicit seat counts (`8 seats left`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
