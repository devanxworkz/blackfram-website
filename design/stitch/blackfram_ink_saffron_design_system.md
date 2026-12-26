---
name: "Blackfram — Ink & Saffron"
description: "Warm editorial minimalism for Blackfram, an AI-powered creator and influencer SaaS platform built on warm parchment surfaces, deep ink typography, and selective saffron accents."
---

## Overview

Blackfram is a premium minimal SaaS platform for content creators and influencers. The visual language balances editorial warmth with crisp SaaS clarity—pairing warm parchment grounds (`#fbf8f3`) and elevated ivory cards (`#fffdfa`) with deep ink typography (`#17130f`), restrained hairline borders (`#e6dccd`), and selective burnt saffron accents (`#c2410c`) reserved for primary actions and active states.

The interface is designed to feel calm, trustworthy, and effortless for non-technical creators while providing the structural precision of modern tools like Linear and Stripe.

## Colors

The **Ink & Saffron** palette avoids cold, generic purple-on-white SaaS clichés. Warm parchment grounds reduce eye strain during long editing sessions, while deep ink contrast panels (`#1b1a17`) anchor high-priority identity and status cards.

- **Backgrounds & Surfaces:** `bg` (`#fbf8f3`) is the main canvas ground; `surface` (`#f4efe6`) provides secondary tonal grouping for sidebars, table headers, and subtle containers; `elevated` (`#fffdfa`) lifts cards, modals, and form surfaces.
- **Ink & Borders:** `ink` (`#17130f`) and `ink-muted` (`#6b6156`) establish clear typographic hierarchy; `border` (`#e6dccd`) defines crisp 1px hairlines without heavy drop shadows.
- **Saffron Accent:** `accent` (`#c2410c`) and `accent-hover` (`#a8370a`) mark primary CTAs, active navigation indicators, and key focus rings. `accent-soft` (`#faede3`) tints active pills and selected states.
- **Contrast Panel:** `contrast-panel` (`#1b1a17`) with `on-contrast-panel` (`#f7f2e9`) is used for hero identity cards, dark-mode public page previews, and primary promotional callouts.

```yaml
colors:
  bg: "#fbf8f3"
  on-bg: "#17130f"
  surface: "#f4efe6"
  on-surface: "#17130f"
  surface-hover: "#ebe3d5"
  elevated: "#fffdfa"
  on-elevated: "#17130f"
  ink: "#17130f"
  ink-muted: "#6b6156"
  border: "#e6dccd"
  border-strong: "#d4c6b2"
  primary: "#c2410c"
  on-primary: "#ffffff"
  accent: "#c2410c"
  on-accent: "#ffffff"
  accent-hover: "#a8370a"
  accent-soft: "#faede3"
  on-accent-soft: "#832600"
  contrast-panel: "#1b1a17"
  on-contrast-panel: "#f7f2e9"
  contrast-panel-muted: "#b5ada2"
  success: "#1f6b45"
  on-success: "#ffffff"
  success-soft: "#e6f4ec"
  on-success-soft: "#13442b"
  warning: "#a55a12"
  on-warning: "#ffffff"
  warning-soft: "#fdf3e7"
  on-warning-soft: "#663406"
  danger: "#b3261e"
  on-danger: "#ffffff"
  danger-soft: "#fcebea"
  on-danger-soft: "#6e140f"
  info: "#26467f"
  on-info: "#ffffff"
  info-soft: "#eaf0fa"
  on-info-soft: "#162b52"
```

## Typography

A three-family typographic system gives Blackfram its editorial SaaS character:

- **Fraunces (`headline` / `display`):** Expressive, warm serif used for hero headings, page titles, and creator display names with tight tracking (`-0.02em`).
- **Inter (`body` / `label`):** Clean, legible grotesque sans-serif for all dashboard navigation, forms, tables, and body copy.
- **JetBrains Mono (`mono`):** Crisp monospace with `tabular-nums` for public URLs (`/u/username`), KPI metrics, timestamps, and uppercase technical kickers.

```yaml
typography:
  display-lg:
    fontFamily: "Fraunces"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.96px
  display-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.64px
  display-md:
    fontFamily: "Fraunces"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.72px
  display-md-mobile:
    fontFamily: "Fraunces"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.56px
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.56px
  headline-md:
    fontFamily: "Fraunces"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.32px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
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
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
```

## Layout & Spacing

Desktop dashboard screens use a fixed `240px` left sidebar (`bg-surface`, `border-r border-border`) paired with a sticky top bar (`56px` height) and a fluid main content area constrained to `max-w-6xl` with `24px`–`32px` padding. Tablet (`< 1024px`) collapses the sidebar into a slide-over drawer. Mobile (`< 640px`) uses single-column stacks, `44px+` touch targets, and a sticky bottom action bar on editor screens.

Public creator pages (`/u/:username`) use a focused `max-w-xl` (`576px`) centered editorial column on desktop and edge-to-edge `16px` padded layout on mobile.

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

Hierarchy relies on **tonal surface stepping** and **crisp 1px hairline borders** (`#e6dccd`) rather than heavy drop shadows. Cards sit on `elevated` (`#fffdfa`) over `bg` (`#fbf8f3`) with a `1px solid #e6dccd` border. Interactive hover states step up slightly in border contrast (`#d4c6b2`) or surface tone (`#f4efe6`). Floating modals, dropdowns, and phone preview frames use subtle, warm-tinted ambient shadows.

## Shapes

Corners are structured and approachable without excessive pill-inflation:
- **Inputs, Buttons, and Small Controls:** `10px` (`rounded-DEFAULT`)
- **Cards, Modals, and Panels:** `16px` (`rounded-lg`)
- **Phone Mockup Frames:** `24px` (`rounded-xl`)
- **Status Pills and Avatars:** `9999px` (`rounded-full`)

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Interactive controls respond immediately (`100ms`), while drawers, modals, and AI draft panels enter smoothly (`220ms`) with a clean deceleration curve. No decorative loops or bouncing animations.

```yaml
motion:
  state-change:
    duration: 100ms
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

- **Tone:** Calm, encouraging, plain-spoken, and direct. Never use generic AI hype words ("Elevate", "Reimagine", "Seamlessly").
- **Capitalisation:** Sentence case for headings, buttons, and labels; uppercase `JetBrains Mono` (`11px`, `tracking-wider`) only for section kickers and metadata tags.
- **Action Labels:** Specific verb-object phrases (`Copy page URL`, `Save draft`, `Publish page`, `Export CSV`).
- **Numbers & Currency:** Always apply `tabular-nums`. Regional pricing displays `₹99/mo` (India) and `$5/mo` (Global) clearly without hidden fees.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **Do** preserve the Ink & Saffron palette (`#fbf8f3`, `#f4efe6`, `#fffdfa`, `#17130f`, `#c2410c`, `#e6dccd`, `#1b1a17`).
- **Do** use `Fraunces` for major headings, `Inter` for UI/body, and `JetBrains Mono` for URLs, metrics, and mono kickers.
- **Do** ensure `44px` minimum touch targets on mobile controls.
- **Don't** use purple-to-blue gradients, glassmorphism blur, neon glows, or generic Tailwind gray/blue colors.
- **Don't** invent unrelated enterprise features or crowd screens with decorative graphics.
