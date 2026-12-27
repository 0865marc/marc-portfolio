---
version: alpha
name: Marc Portfolio — Datasheet Industrial
description: Technical datasheet portfolio inspired by Braun and Teenage Engineering with matte warm e-ink paper, deep graphite dark bands, hairline grids, Kanit display typography, monospace metadata, and a single signal-orange accent.
colors:
  paper: "#F3F2EE"
  paper-subtle: "#E9E7E0"
  paper-card: "#FAF9F5"
  paper-border: "#C8C5BA"
  ink: "#141414"
  ink-muted: "#4F4E48"
  dark: "#141414"
  dark-card: "#1C1C1A"
  dark-border: "#2F2F2B"
  dark-ink: "#F3F2EE"
  dark-muted: "#C2C0B7"
  signal: "#FF5A1F"
  signal-paper: "#9A3412"
  signal-dark: "#FF8559"
typography:
  display:
    fontFamily: "Kanit, sans-serif"
    fontSize: "5.4rem"
    fontWeight: 900
    lineHeight: 0.94
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "Kanit, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 900
    lineHeight: 1.04
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Kanit, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0em"
  body-lg:
    fontFamily: "Kanit, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 300
    lineHeight: 1.62
    letterSpacing: "0em"
  body:
    fontFamily: "Kanit, sans-serif"
    fontSize: "1rem"
    fontWeight: 300
    lineHeight: 1.65
    letterSpacing: "0em"
  meta:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.14em"
rounded:
  control: "8px"
  card-sm: "14px"
  card-md: "20px"
  pill: "9999px"
spacing:
  gutter-mobile: "20px"
  gutter-small: "32px"
  gutter-medium: "40px"
  section-mobile: "48px"
  section-desktop: "72px"
  control-min: "44px"
  content-wide: "1152px"
  reading: "768px"
components:
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "{spacing.gutter-mobile}"
    height: "{spacing.control-min}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "{spacing.gutter-mobile}"
    height: "{spacing.control-min}"
  button-signal:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "{spacing.gutter-mobile}"
    height: "{spacing.control-min}"
  card-paper:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card-md}"
    padding: "{spacing.gutter-mobile}"
  card-dark:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-ink}"
    rounded: "{rounded.card-md}"
    padding: "{spacing.gutter-mobile}"
---

## Overview

Marc Portfolio (`mteixido.dev`) is a Spanish-language professional portfolio built with a **Datasheet Industrial** aesthetic inspired by Dieter Rams/Braun functionalism and Teenage Engineering spec sheets. It connects Marc's electronics/IoT foundation, full-stack software engineering, IT project leadership, personal products, and interactive LLM learning labs with tactile restraint and zero decorative bloat.

## Colors

- **Paper — `#F3F2EE`:** primary matte e-ink page background paired with a subtle 28 px technical grid on hero and formation sections.
- **Paper Subtle / Card / Border — `#E9E7E0` / `#FAF9F5` / `#C8C5BA`:** specimen frames, segmented controls, and crisp 1 px hairline seams.
- **Ink / Muted — `#141414` / `#4F4E48`:** primary typography and technical metadata on paper surfaces (~16.8:1 and ~7.2:1 contrast).
- **Dark Band / Card / Border — `#141414` / `#1C1C1A` / `#2F2F2B`:** high-contrast graphite bands for project motion showcases, interactive LLM labs, and the contact footer (`#F3F2EE` text).
- **Signal Accent — `#FF5A1F`:** reserved exclusively for active indicators, section top rules, progress bars, and primary signal buttons. Small text uses WCAG AA–verified variants (`#9A3412` on paper, `#FF8559` on dark graphite).

## Typography

Local `@fontsource/kanit` (weights 300, 400, 500, 900) handles uppercase editorial headlines and readable body prose; native system monospace renders technical datasheet metadata (`REV`, `BALAGUER · CET`, `CTRL+K`). Runtime has zero remote-font dependencies.

## Layout & Spacing

Mobile-first from 20 px gutters scaling to 32 px and 40 px within a 1152 px container. Sections alternate deliberately between matte paper (`#F3F2EE`) and deep graphite (`#141414`) with a 3 px `#FF5A1F` signal boundary. Nested grids preserve `min-width: 0`, wrapping, and zero horizontal overflow from 320 px upward.

## Elevation & Depth

Flat, structural precision. Depth comes from paper-to-graphite contrast, hairline borders, specimen bezels, and subtle tactile button translation (`1px`). Avoid neon glow, heavy blur glassmorphism, or decorative drop shadows.

## Shapes

- `8px–14px` for technical buttons, keyboard keys, and inner viewports.
- `20px` for datasheet modules, specimen frames, and project motion cards.
- `9999px` pills for primary actions, status chips, and model tags.
- Every interactive control enforces a 44 px minimum target height.

## Components

- **Site Header & `Ctrl+K` Palette:** persistent monospace navigation bar with a native `<dialog>` command palette (`CommandPalette.astro`) providing instant route jumping, project access, `/colophon/`, `/llms.txt`, and clipboard email copy.
- **Hero Lens Switcher & `AvatarStage`:** 3-way segmented perspective selector (`Resumen 30s`, `Producto y Negocio`, `Cloud e IA aplicada`, synced with `?view=`) paired with a clean framed procedural WebGL 3D portrait featuring subtle gaze-led cursor tracking, natural blinking, an inline SVG fallback, and a static `prefers-reduced-motion` pose.
- **Interactive Bridge Inspector:** 4-node schematic linking electronics/IoT, full-stack/data, IoT product roadmap, and personal AI/software products to a live monospace readout panel.
- **Project Motion Cards & Showcases (`ProjectMotionCard`, `ProjectShowcasePlayer`):** dark graphite spec cards and detail-page showcases with locally generated WebM VP9 product motion demos, crisp WebP posters, viewport-lazy playback (`preload="none"`), accessible Pause/Play and chapter-jump controls, project logos, and links to case studies and live apps.
- **Interactive GenAI Notebook & Labs (`/genai/`):** high-contrast dark graphite interactive playgrounds (Courses 1–5), interactive HTML/CSS/SVG step-by-step walkthroughs (`GenaiWalkthrough`), searchable human glossary, and a 9-rule silent LLM training checklist paired with light reading copy and single sticky syllabus navigation (with 301 redirects from `/aprendizaje/`).

### Accessibility

Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), Spanish accessible labels, logical heading hierarchy, `aria-pressed` states, and `aria-live="polite"` status feedback. Preserve 3 px high-contrast `:focus-visible` outlines (`#141414` on paper, `#F3F2EE` on dark), native `<dialog>` focus trapping, `prefers-reduced-motion` animation pauses, no-JS readability of primary content, and zero horizontal overflow at 320 px.

## Do's and Don'ts

### Do

- Keep `#FF5A1F` scarce and functional (active dots, playheads, section dividers, signal CTAs); use `#9A3412` on paper and `#FF8559` on dark for small text.
- Preserve local fonts, local media, static HTML output, and strict asset budgets.
- Provide static poster fallbacks and pause controls for any 3D avatar or project motion video.

### Don't

- Reintroduce unrelated neon accents, generic dark SaaS bento templates, scroll-jacking, or remote font/media URLs.
- Hide core biographical or project content behind JavaScript or hover-only interactions.
- Publish confidential employer internals, invented metrics, or unsupported titles.
