---
name: web-creative-layouts
description: Implement 12 expressive web page layouts (Floating Islands, Honeycomb Grid, Split Flap, Scattered Collage, Giant Type Hero, Mosaic Shuffle, Shape Wrap, Fisheye Dock, Orbit Gallery, Parallax Layers, Marquee Rows, Before/After) with mobile fallbacks and reduced-motion rules.
platform: web
sections: [layout, hero, ui, gallery, showcase, landing]
tags: [layout, creative, grid, collage, parallax, marquee, dock, gallery, css]
roles: [designer]
requires: [shared-design-tokens]
---

# Web Creative Layouts

Use these 12 distinctive layout patterns to break out of repetitive generic card grids while keeping responsive stability, keyboard accessibility, and `DESIGN.md` token discipline.

## When to use
- Designing heroes, portfolios, product showcases, interactive galleries, editorial features, or comparison sections.
- Pair with `web-responsive-layout` for baseline breakpoints/containers and an animator skill (`web-motion-ui-craft`, `web-micro-interactions`, or `web-gsap-scrolltrigger`) for motion choreography.

## When NOT to use
- Dense data tables, forms, or admin settings where predictable scanning matters more than novelty.
- Mobile native (React Native / Flutter) or backend-only projects.

## 12 Creative Layout Catalog

| # | Pattern | Best for | Implementation technique | Mobile fallback (`< 768px`) |
|---|---|---|---|---|
| 1 | **Floating Islands** | Modular nav, SaaS hero chrome, spatial toolbars | Detached rounded surface clusters (`border-radius`, subtle elevation/border tokens) floating over open canvas with generous gaps | Stack or dock compactly at bottom/top with safe-area padding |
| 2 | **Honeycomb Grid** | Avatars, integrations, feature clusters, skill maps | Offset hexagonal rows using CSS Grid + `clip-path: polygon(...)` (hex) or SVG masks; stagger even rows by half cell width | Collapse to 2–3 column clean grid or hex scroll strip |
| 3 | **Split Flap** | Live counters, departure boards, headlines, dates | Monospaced character tiles (`tabular-nums`) with top/bottom halves flipping along `rotateX()` (`perspective()`) on value change | Reduce font scale, wrap cleanly; skip 3D flip on reduced motion |
| 4 | **Scattered Collage** | Lookbooks, press walls, moodboards, brand stories | Layered absolute/grid-overlapped media frames with slight rotations (`-6deg..6deg`), subtle z-index depth, and gentle hover straighten | Reflow to clean staggered 2-col grid or horizontal snap carousel |
| 5 | **Giant Type Hero** | Editorial, fashion, studio, sports, luxury launches | Viewport-scaled display headline (`clamp()`/`vw` with tight leading) spanning edge-to-edge behind or framing a focused subject | Scale down with `clamp()` to stay within 360px with zero overflow |
| 6 | **Mosaic Shuffle** | Portfolios, category galleries, dynamic case studies | Asymmetric CSS Grid spanning varied `col-span`/`row-span` cells; reorder smoothly via FLIP/View Transitions when filtering | Collapse to balanced 1–2 column masonry/grid preserving aspect ratios |
| 7 | **Shape Wrap** | Magazine articles, storytelling bios, product callouts | Editorial text flowing around circular/diagonal cutouts using `shape-outside` + `float` + matching `clip-path` | Drop `shape-outside`/`float` below 768px; stack media above text |
| 8 | **Fisheye Dock** | Quick-launch toolbars, macOS-style nav, media pickers | Horizontal flex dock magnifying hovered item (`transform: scale()`) and tapering neighbors smoothly by pointer distance | Standard scrollable tap-target bar (`>= 44px`, no magnification) |
| 9 | **Orbit Gallery** | Product collections, 360° showcases, team spotlights | Cards positioned radially around a center anchor (`transform: rotate() translate() rotate()`) with interactive focus/select | Replace radial orbit with swipeable `scroll-snap-type: x mandatory` strip |
| 10 | **Parallax Layers** | Magazine heroes, travel/real-estate, depth stories | Stacked background, oversized typography, and transparent cutout foreground layers translating at staggered speeds (`transform: translateY()`) | Flatten to gentle vertical shift or static layered poster |
| 11 | **Marquee Rows** | Client logos, reviews, press quotes, ticker ribbons | Dual-row duplicated flex tracks translating infinitely (`translateX(-50%)`) with opposite directions, edge fade mask, and pause button | Keep smooth slower marquee or allow horizontal swipe; pause on hover/focus |
| 12 | **Before/After** | Redesigns, photo grading, restorations, craft reveals | Two overlapping aligned frames with upper layer clipped by `clip-path: inset(0 X% 0 0)` driven by accessible `<input type="range">` slider | Full-width touch-friendly drag slider (`>= 44px` thumb) |

## Sliders & Navigation Menu Patterns
- **10 Image Sliders**: Fade Slider · Swipe Cards · Ken Burns · Thumbnail Strip · Netflix Row · Before & After · Stacked Deck · Infinite Marquee · Zoom Gallery · Polaroids
- **10 Menu Animations**: Hamburger Morph · Fullscreen Overlay · Side Drawer · Circle Expand · Bottom Sheet · Tab Bar Pill · Dropdown Stagger · Radial Menu · Mega Menu · Command Palette

## Rules
1. **Pick 1–2 standout patterns per page**: never stack more than two novel layouts on the same screen—let quiet editorial sections give them breathing room.
2. **Design tokens only**: colors, gaps, radii, shadows, and durations come from `DESIGN.md` tokens.
3. **Zero horizontal overflow**: clip decorative rotations/offsets on a section wrapper (`overflow-x: clip`) and test at `360px`, `768px`, `1024px`, and `1440px`.
4. **Accessibility & controls**:
   - **Marquee Rows** require a visible **Pause/Play** toggle and pause on hover/focus.
   - **Before/After** uses a keyboard-operable `<input type="range">` with clear `aria-label`.
   - **Split Flap** keeps full readable text via `aria-label` or `sr-only`.
5. **Reduced motion**: under `@media (prefers-reduced-motion: reduce)`, disable infinite marquees, orbit drift, 3D split flips, and parallax shifts while keeping all content legible.
6. **Composite-only animation**: animate `transform`, `opacity`, and `clip-path` only.

## Checklist
- [ ] Layout pattern fits the section's content and niche (max 1–2 novel patterns per screen)
- [ ] Clean mobile fallback verified at `360px` with zero horizontal overflow
- [ ] Keyboard and screen-reader parity verified (`Pause` on marquee, range input on Before/After, `aria-label` on Split Flap)
- [ ] `@media (hover: hover)` guards pointer effects (Fisheye Dock, Collage hover)
- [ ] `@media (prefers-reduced-motion: reduce)` fallback verified
- [ ] Colors, spacing, radii, and motion timings use `DESIGN.md` tokens
