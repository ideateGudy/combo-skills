---
name: web-micro-interactions
description: Implement 20 purposeful web UI micro-interactions (hover states, state swaps, form feedback, reveals, shimmers, toasts, and celebratory bursts) using design tokens and reduced-motion discipline.
platform: web
sections: [ui, motion, components, forms, feedback, hero]
tags: [ui, micro-interactions, hover, transitions, feedback, forms, toast, button, animation]
roles: [animator]
requires: [shared-design-tokens]
---

# Web UI Micro-Interactions

Implement crisp, responsive UI micro-interactions from the 20-pattern catalog below. Every interaction must give clear feedback, clarify state transitions, or reward user action—never decorate without purpose.

## When to use
- Adding hover, press, focus, toggle, validation, swap, reveal, dropdown, or toast transitions to web components.
- Elevating buttons, cards, avatar stacks, checkboxes, inputs, and inline status indicators.

## When NOT to use
- Mobile native (React Native / Flutter) or backend-only projects.
- Standalone loading spinners, progress bars, and wait loops — use `web-loading-animations`.
- Scroll-linked storytelling or pinned sections — use `web-gsap-scrolltrigger`.

## Rules
1. **Snappy durations & tokens**: micro-interactions typically run 120ms–320ms using tokenized easing curves (fast-out/spring for entrances, crisp ease for exits).
2. **Guard hover states**: wrap pointer hover effects in `@media (hover: hover) and (pointer: fine)` so touch devices never get stuck hover states.
3. **Composite-only motion**: animate `transform`, `opacity`, `clip-path`, or SVG `stroke-dashoffset`. Avoid animating layout geometry (`width`, `height`, `margin`, `top`, `left`).
4. **Reduced motion**: respect `@media (prefers-reduced-motion: reduce)` by disabling tilts, shakes, confetti bursts, and slides while keeping instant opacity/state clarity.
5. **Keyboard & screen-reader parity**: focus-visible states mirror key hover affordances; dynamic swaps (`Text state swaps`, `Error state shake`, `Toast open/close`) update accessible labels or `aria-live` regions.

## 20 UI Micro-Interaction Catalog

| # | Pattern | Best for | Recommended technique |
|---|---|---|---|
| 1 | **3D tilt** | Feature cards, badges, passes | Pointer-position normalized `perspective()` + subtle `rotateX`/`rotateY` (≤ 8deg) with soft specular highlight; reset smoothly on leave |
| 2 | **Number pop-in** | Counters, prices, metrics | Vertical clip-masked slide/scale pop-in per changing digit with `font-variant-numeric: tabular-nums` |
| 3 | **Text state swaps** | Submit → Saved, Copy → Copied | Cross-fade + slight `translateY` exit/enter inside an `overflow: hidden` wrapper; keep button width stable |
| 4 | **Confetti burst** | Milestone completion, first success | Lightweight pooled particles (CSS transforms or `<canvas>`) bursting outward with gravity/fade, auto-cleaned on end; skip on reduced motion |
| 5 | **Gooey plus reveal** | Floating action buttons (FAB) | Expanding radial/linear action buttons revealed via SVG `feGaussianBlur` + `feColorMatrix` threshold filter (use sparingly for perf) |
| 6 | **Icon swap** | Copy/check, theme toggle, play/pause | Overlapping icons switching via `opacity`, `scale(0.6→1)`, and light `rotate()` |
| 7 | **Success check** | Payments, saves, form completion | SVG checkmark `<path>` drawn with `stroke-dashoffset` plus gentle scale pop on outer ring |
| 8 | **Avatar group hover** | Team/collaborator stacks | Overlapping avatars spreading slightly (`translateX`) with hovered item scaling up, lifting `z-index`, and showing tooltip |
| 9 | **Card stack hover** | Decks, galleries, previews | Layered cards fanning outward (`rotate` + `translateX/Y`) on container hover/focus-within |
| 10 | **Error state shake** | Invalid input, failed passcode | Short damped horizontal oscillation (`translateX`) paired with token error border and `aria-invalid` / error message |
| 11 | **Input clear with dissolve** | Search bars, filter inputs | Text/value cleared with quick opacity/blur dissolve layer while clear icon scales out and focus stays in input |
| 12 | **Skeleton loader and reveal** | Async cards, detail panes | Smooth cross-fade/unclip transition replacing skeleton shimmer with real content while preserving container size |
| 13 | **Text reveal** | Headings, quotes, onboarding copy | Per-line or per-word `translateY(100%→0)` inside `overflow: hidden` masks with short staggered delays |
| 14 | **Shimmer text** | Inline highlights, status labels | Soft linear-gradient highlight sweeping across text via `background-clip: text` |
| 15 | **Organic shimmer** | Premium cards, AI badges | Multi-stop radial/conic soft highlight drifting gently on curved paths using `transform` + `opacity` |
| 16 | **Dropdown menu morph** | Nav menus, popovers, selects | Shared container morphing position/scale/opacity from trigger origin (`transform-origin` anchored to trigger) |
| 17 | **Toast open/close** | Confirmations, undo prompts | Springy slide/scale entrance, swipe/button dismiss exit, pause auto-dismiss on hover/focus, `role="status"` / `aria-live="polite"` |
| 18 | **Like button** | Social actions, favorites | Scale spring bounce on heart/icon fill paired with radial ring/particle burst; update `aria-pressed` |
| 19 | **Learn more hover** | Cards, marketing links | Subtle arrow nudge (`translateX(4px)`) and underline reveal (`scaleX(0→1)` from left) |
| 20 | **Checkbox check** | Forms, task lists, settings | Box fill transition + SVG checkmark stroke draw with slight spring scale; keep native `<input type="checkbox">` accessible |

## Additional Component Interaction Patterns
*(Guard pointer/hover effects with `@media (hover: hover) and (pointer: fine)`; skip decorative trails on touch & reduced motion.)*
- **10 Card Hovers**: Lift Shadow · 3D Tilt · Glow Border · Image Zoom · Flip Card · Spotlight Card · Reveal Info · Gradient Shift · Stack Fan · Magnetic Card
- **10 Button Styles**: Magnetic · Liquid Fill · Glow Border · 3D Press · Confetti Pop · Shimmer · Morph · Ripple · Neon Pulse · Glitch
- **10 Tooltips**: Fade Up · Spring Pop · Glass Tip · Follow Cursor · Preview Card · Keyboard Hint · Guided Tour · Neon Glow · Typewriter · Morph Bubble
- **10 Cursor Effects (desktop pointer-only)**: Trail · Spotlight · Magnetic · Blob Follow · Sparkles · Emoji Rain · Ring Follow · Text Cursor · Paint Brush · Gravity Dots

## Starter template
Adapt token-bound, hover-guarded, reduced-motion-safe CSS starters from `templates/micro-interactions.css` (Error State Shake, Text State Swap, Icon Swap, Learn More Hover, Checkbox Check) instead of rewriting transitions from scratch.

## Checklist
- [ ] Every interaction communicates state, feedback, or affordance
- [ ] Timing and easing values come from `DESIGN.md` tokens
- [ ] Hover effects are guarded with `@media (hover: hover) and (pointer: fine)`
- [ ] Keyboard focus-visible and ARIA states (`aria-pressed`, `aria-invalid`, `aria-live`) match visual transitions
- [ ] `@media (prefers-reduced-motion: reduce)` disables non-essential motion while keeping state clear
- [ ] No layout thrash or CLS (composite-only properties, stable button/container dimensions)
