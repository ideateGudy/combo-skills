---
name: web-loading-animations
description: Implement 20 reusable, token-driven web loading animations (spinners, bars, skeletons, shimmers, orbits, and progress indicators) with GPU-friendly CSS/SVG and reduced-motion fallbacks.
platform: web
sections: [ui, motion, components, loading, feedback]
tags: [ui, loading, spinners, skeleton, shimmer, progress, css, svg, animation]
roles: [animator]
requires: [shared-design-tokens]
---

# Web Loading Animations

Implement purposeful, accessible loading states and progress indicators using the 20-pattern catalog below. Always bind colors, sizes, radii, durations, and easing curves to `DESIGN.md` tokens and prefer `transform` and `opacity` (or SVG `stroke-dashoffset`) for 60fps rendering.

## When to use
- Building loading indicators, placeholders, skeletons, upload/sync progress bars, or typing/thinking states.
- Replacing generic unbranded spinners with a consistent, token-matched loading system.

## When NOT to use
- Mobile native (React Native / Flutter) or backend-only projects.
- Non-loading interactive states (hover, press, validation, toasts) — use `web-micro-interactions`.
- Full-page scroll choreography — use `web-gsap-scrolltrigger`.

## Rules
1. **Match wait type**: use skeletons for known layouts, determinate bars (`Percent Bar`, `Battery Charge`, `Liquid Fill`) when progress is known, and compact spinners/dots for short indeterminate waits.
2. **Design tokens only**: colors, spacing, stroke widths, radii, durations, and easing curves come from tokens—no hard-coded hex values or arbitrary timings.
3. **Composite-only & SVG hygiene**: animate `transform`, `opacity`, `clip-path`, or SVG `stroke-dashoffset`. Avoid animating `width`, `height`, `top`, or `left` (use `scaleX` for progress bars).
4. **Accessible status semantics**: include `role="status"` and `aria-live="polite"` (or `role="progressbar"` with `aria-valuenow`/`aria-valuemin`/`aria-valuemax` for determinate indicators), plus screen-reader text (`sr-only`). Mark decorative SVGs `aria-hidden="true"`.
5. **Reduced motion**: under `@media (prefers-reduced-motion: reduce)`, replace continuous bounces, orbits, flips, and shimmers with calm opacity pulses or static progress states.
6. **Prevent layout shift**: reserve exact container dimensions so swapping from loader to content causes zero CLS.

## 20 Loading Animation Catalog

| # | Pattern | Best for | Recommended technique |
|---|---|---|---|
| 1 | **Bouncing Ball** | Playful empty/boot states | Single element with `transform: translateY()` + `scaleX/scaleY` squash-and-stretch on landing + synced shadow opacity |
| 2 | **Spinner Arc** | Buttons, inline async actions | SVG `<circle>` or CSS `border-top-color` rotated via `transform: rotate()` |
| 3 | **Bouncing Dots** | Compact inline waits, chats | 3 flex dots sharing one keyframe with staggered `animation-delay` |
| 4 | **Pulse Rings** | Live search, radar, connecting | 2–3 absolute circles scaling outward (`transform: scale()`) while fading `opacity: 0` |
| 5 | **Indeterminate Bar** | Page-top / modal unknown waits | Clipped track with inner bar translated (`translateX`) and scaled (`scaleX`) across track |
| 6 | **Skeleton Shimmer** | Cards, feeds, tables, profiles | Layout-matched neutral blocks with a diagonal gradient overlay shifted via `transform: translateX()` |
| 7 | **Orbit** | AI/compute processing, brand loaders | Parent rotated container or 2–3 orbital dots on circular paths using `rotate()` + `translateX()` |
| 8 | **Equalizer Bars** | Audio, streaming, voice activity | 3–5 vertical bars using `transform: scaleY()` from `transform-origin: bottom` with staggered delays |
| 9 | **Square Morph** | Branded/geometric transitions | Single square morphing `border-radius` + `rotate()` (and gentle `scale()`) cleanly between states |
| 10 | **Liquid Fill** | Uploads, tank/quota progress | Clipped container with rising `translateY()` level and horizontally scrolling SVG wave path |
| 11 | **Dot Grid Wave** | Data processing, matrix states | 3×3 or 4×4 CSS Grid of dots pulsing `scale()`/`opacity` with diagonal `(row + col)` delay offsets |
| 12 | **Infinity Trail** | Continuous sync, loop workflows | SVG figure-8 `<path>` with animated `stroke-dasharray` and `stroke-dashoffset` |
| 13 | **Flipping Square** | Page/card loaders | 3D CSS square using `perspective()` + `rotateX(180deg)` then `rotateY(180deg)` |
| 14 | **Gradient Ring** | Premium/hero spinners | `conic-gradient` ring masked with `mask-image` / inner cutout, rotated smoothly via `transform: rotate()` |
| 15 | **Typing Dots** | Chat replies, LLM streaming | 3 small dots fading and lifting subtly (`translateY(-2px)` + `opacity`) inside a bubble |
| 16 | **Spoke Spinner** | OS-style/compact controls | 8–12 evenly rotated spokes sharing a stepped `opacity` fade keyframe |
| 17 | **Percent Bar** | File uploads, multi-step imports | Determinate track with `scaleX(progress)` (`transform-origin: left`) + tabular numeric percentage (`font-variant-numeric: tabular-nums`) |
| 18 | **Chasing Squares** | Grid/app initialization | 4 squares inside a 2×2 grid animating position or staggered `opacity`/`scale()` sequentially around the perimeter |
| 19 | **Text Shimmer** | "Thinking…", status labels | `background-clip: text` linear gradient highlight sweeping across muted text |
| 20 | **Battery Charge** | Device/sync/energy status | Rounded battery shell + terminal cap with stepped or smooth inner segments (`scaleX` / `opacity`) |

## 10 Full-Screen Loading Screens
*(For full-page boot/app-init; pair with `shared-ui-feedback-patterns` for progress bars.)*
1. **Skeleton** · 2. **Progress Ring** · 3. **Liquid Fill** · 4. **Dot Wave** · 5. **Morphing Blob** · 6. **Mini Game** (playful long waits) · 7. **Rocket Launch** · 8. **Text Scramble** · 9. **Orbit** · 10. **Curtain Reveal** (smooth exit unveiling the loaded view).

## Starter template
Adapt token-bound, reduced-motion-safe CSS starters from `templates/loaders.css` (Spinner Arc, Bouncing Dots, Pulse Rings, Skeleton Shimmer, Percent Bar, Indeterminate Bar, Equalizer Bars) instead of rewriting keyframes from scratch.

## Checklist
- [ ] Pattern matches the wait type (skeleton, determinate, or indeterminate)
- [ ] All colors, sizes, durations, and easings reference `DESIGN.md` tokens
- [ ] Animations stick to GPU-friendly properties (`transform`, `opacity`, `clip-path`, SVG `stroke-dashoffset`)
- [ ] Proper ARIA semantics (`role="status"` / `role="progressbar"`, `aria-live`, `sr-only` label)
- [ ] `@media (prefers-reduced-motion: reduce)` fallback verified
- [ ] Zero layout shift (CLS) when transitioning from loading state to loaded content
