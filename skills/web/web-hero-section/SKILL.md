---
name: web-hero-section
description: Compose the first viewport of a website - headline hierarchy, one primary CTA, supporting media and LCP-safe loading. Use for any hero or above-the-fold section. For scroll-scrubbed hero video also use web-scroll-scrubbed-video.
platform: web
sections: [hero, above-the-fold]
tags: [hero, layout, copy, lcp]
roles: [designer]
requires: []
---

# Hero Section

## Structure (match format first; do not mix)
0. **Skip hero when immediacy is the point**: Dashboards, analytics consoles, docs, search indexes, and tools open **directly into the live workspace**—never push controls or data below a `100vh` marketing banner.
1. **Centered monumental**: oversized `<h1>` (`clamp(3.5rem, 7.5vw, 8rem)`) + 1–2 short lines + one primary CTA above a wide (`80%–100%`) interactive stage or preview.
2. **Full-bleed media**: edge-to-edge `100svh` visual bleeding to `y = 0` behind a borderless header, text overlaid with a scrim.
3. **Scroll story**: pinned scrubbed media with text steps (use `web-scroll-scrubbed-video`).
*(Avoid the cliché `50/50` split hero with `left H1 + long paragraph + CTA + 3 bottom stat columns | right media box` unless explicitly requested.)*

## Rules
- Headline: states the benefit or a point of view, <= 12 words; supporting copy <= 25 words; no 3–4 item KPI/stat footer strip at the bottom of the hero.
- Exactly one primary CTA plus at most one secondary (text link style).
- First viewport shows the product/outcome, not a logo wall. Trust signals go directly below.
- The LCP element (hero image or poster) is preloaded/`priority`; no layout shift; set dimensions.
- Overlay text on media needs a scrim to reach 4.5:1 contrast.
- Navigation is quiet: brand wordmark outweighs menu links, 3–5 links, one CTA; collapses <= 768px; borderless over hero `y = 0` with clean surface separation on scroll.
- Entrance animation <= 800ms total; content visible without JS animation completing.

## Design References
- `cta.gallery` (CTA patterns), `footer.design` (footer layouts), `supply.madebyoversight.com/sections`, `scrolltide.co`, `3dicons.co` (hero/feature media).

## 10 Hero Patterns
1. **Aurora Gradient** · 2. **Split Screen** · 3. **Big Type** · 4. **Floating Cards** · 5. **3D Phone** · 6. **Spotlight** · 7. **Globe** · 8. **Logo Marquee** · 9. **Live Demo** · 10. **Scroll Zoom**

## Checklist
- [ ] One focal point, one primary CTA
- [ ] LCP asset optimized and prioritized; CLS = 0
- [ ] Correct at 360 / 768 / 1024 / 1440; `100svh` used
- [ ] Contrast verified over media; reduced-motion fallback
- [ ] Real copy and real media (no placeholders)
