---
name: web-motion-ui-craft
description: Website UI, micro-animations, and component library selection (shadcn/ui, Magic UI, Aceternity, Motion Primitives, uiverse.io, ui.watermelon.sh) inspired by uberdesigner.ai and motionsites.ai. Use when designing web UI/motion. Not for mobile/backend.
platform: web
sections: [hero, ui, motion, components, landing]
tags: [ui, motion, shadcn, uiverse, watermelon, micro-animations, inspiration]
requires: [shared-design-tokens]
---

# Web Motion, UI Craft & Component Libraries

Craft crisp, intentional web UI and micro-animations inspired by [uberdesigner.ai](https://uberdesigner.ai/), [motionsites.ai](https://motionsites.ai/), [inspora.design](https://www.inspora.design/) (curated UI/UX flows), and [scrolltide.co](https://www.scrolltide.co/) (scroll-driven scenes & shaders). **Pick only what fits the stack and `DESIGN.md` Design Brief**—never mix multiple component libraries in one project.

## When to use
- Choosing a component/motion library for a web app or landing page.
- Designing purposeful micro-animations, hover/press states, bento layouts, and transitions.
- Studying public/shipped web UI & motion references to understand how an effect was built.

## When NOT to use
- Mobile or backend projects.
- Simple content/docs pages where native HTML + CSS transitions suffice.

## Component Library Decision Guide (let the Design Brief decide)

| Library | Best for | Avoid when |
|---|---|---|
| **shadcn/ui** | Accessible, unstyled-first Tailwind primitives (dialogs, forms, tables) | Non-Tailwind projects |
| **Origin UI** | Clean, dense SaaS inputs, selects, tables, and form controls | Marketing-only sites |
| **Motion Primitives** | Subtle, restrained micro-interactions (text/number/accordion motion) | Heavy 3D/WebGL showcases |
| **Magic UI** | Marketing landing sections (bento grids, marquees, shimmer/beam CTAs) | Dense enterprise dashboards |
| **Aceternity UI** | Bold hero spotlights, 3D cards, parallax showcases | Minimalist/utility apps |
| **uiverse.io** (`uiverse-io/galaxy`) | Standalone CSS/Tailwind micro-components (toggles, loaders, buttons) | Whole-app design systems |
| **ui.watermelon.sh** (`WatermelonCorp/watermelon-platform`) | Modern interactive React/Tailwind UI blocks | Static HTML sites |
| **libraries.dev** | Open-source React AI UI primitives (voice visualizers, thinking states, animated borders) | Non-AI CRUD forms |

## Studying Public Inspiration (`craft-anything` / `rea`)
When studying how a public preview or shipped client UI/motion works:
- Inspect only **publicly accessible previews or shipped client bundles** (never bypass paywalls or access controls).
- Use `craft-anything` (`storytold/craft-anything`) or `rea` (`morluto/rea`) to inspect DOM structure, CSS keyframes, easing curves, and WebGL/SVG layers, then **reimplement cleanly** using `DESIGN.md` tokens.

## Rules
1. **One primary library**: pick `shadcn/ui` + at most **one** motion/block complement (e.g. `Motion Primitives` for SaaS, `Magic UI` for marketing).
2. **Tokenize copied components**: any snippet from `uiverse.io` or `ui.watermelon.sh` must have hard-coded colors/radii/fonts replaced with `DESIGN.md` CSS variables.
3. **Motion discipline**: `transform` and `opacity` only, 150–300ms UI / 400–800ms reveals, `prefers-reduced-motion` static fallback.

## Design References
- `supply.madebyoversight.com` (`/components`, `/sections`), `60fps.design`, `scrolltide.co`, `godly.website`, `devault.design`, `inspora.design`, `on.design`, `backgrounds.supply`, `grainient.supply`, `3dicons.co` (inspiration only—adapt to `DESIGN.md` tokens, never copy brand identity).

## Checklist
- [ ] Component library matches the `DESIGN.md` Design Brief (no kitchen-sink mixing)
- [ ] All copied snippets converted to `DESIGN.md` tokens (zero raw hex colors)
- [ ] Hover effects wrapped in `@media (hover: hover)` and reduced-motion fallback verified
- [ ] Bundle impact checked (lazy-load heavy motion/3D sections)
