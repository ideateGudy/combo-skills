---
name: web-motion-ui-craft
description: Design and implement purposeful web micro-animations, transitions, and motion hierarchy. Use for web UI animation; not for choosing component libraries or for mobile/backend.
platform: web
sections: [hero, ui, motion, components, landing]
tags: [ui, motion, transitions, micro-animations, inspiration]
roles: [animator]
requires: [shared-design-tokens]
---

# Web UI Motion Craft

Craft purposeful web motion that supports the design brief. Use the current component/template research in `web-ui-library-research` for library selection; this skill owns motion decisions and implementation.

## When to use
- Designing purposeful micro-animations, hover/press states, bento layouts, and transitions.
- Studying public/shipped web UI & motion references to understand how an effect was built.

## When NOT to use
- Mobile or backend projects.
- Simple content/docs pages where native HTML + CSS transitions suffice.

## Studying Public Inspiration (`craft-anything` / `rea`)
When studying how a public preview or shipped client UI/motion works:
- Inspect only **publicly accessible previews or shipped client bundles** (never bypass paywalls or access controls).
- Use `craft-anything` (`storytold/craft-anything`) or `rea` (`morluto/rea`) to inspect DOM structure, CSS keyframes, easing curves, and WebGL/SVG layers, then **reimplement cleanly** using `DESIGN.md` tokens.

## Rules
1. **Motion has a job**: explain hierarchy, feedback, or navigation; do not animate only for decoration.
2. **Tokenize motion**: timing and easing values live in design tokens, not ad-hoc declarations.
3. **Motion discipline**: follow `DESIGN.md` limits, animate only allowed properties, and honor `prefers-reduced-motion`.

## 20 Animation Principles & UX Motion Laws

| # | Principle | Practical UI rule |
|---|---|---|
| 1 | **Squash and stretch** | Subtle volume-preserving `scaleX`/`scaleY` on playful bounces, toggles, or taps (keep restraint on serious UIs) |
| 2 | **Anticipation** | Brief micro-pullback or press-down (`scale(0.96)`) before launching a primary action or transition |
| 3 | **Staging** | Spotlight one focus element at a time (dim backdrop, soften secondary chrome) so the eye knows where to go |
| 4 | **Follow-through** | Trailing settle on child elements or badges (slight overshoot/spring) after the main container stops |
| 5 | **Slow in, slow out** | Use tokenized easing curves (`ease-out` for entrances, `ease-in` for exits)—avoid mechanical linear motion |
| 6 | **Arcs** | Move flying/floating badges or drag targets along subtle curved paths instead of rigid diagonal lines |
| 7 | **Secondary action** | Pair a primary move with a tiny reinforcing detail (e.g., button press + subtle icon nudge or shadow shift) |
| 8 | **Timing** | Micro-feedback `120–200ms`, transitions `200–350ms`, large reveals `400–700ms`; faster = snappier, slower = heavier |
| 9 | **Exaggeration** | Reserve amplified pops/shakes strictly for high-signal states (error shake, milestone confetti), never routine nav |
| 10 | **Solid drawing** | Keep consistent 3D perspective, shadow direction, and volume during flips, tilts, and drawers |
| 11 | **Staggering** | Cascade list/grid reveals with short `30–60ms` offsets (cap total stagger so long lists never feel sluggish) |
| 12 | **Origin awareness** | Anchor `transform-origin` to the trigger element so popovers, menus, and tooltips expand from where the user clicked |
| 13 | **Rubber banding** | Add gentle damped resistance at scroll/drag boundaries instead of harsh dead stops |
| 14 | **Interruptible motion** | Ensure users can reverse, close, or re-trigger animations mid-flight without waiting for timers to finish |
| 15 | **Frequency of use** | Keep 100×/day actions near-instant and minimal; reserve richer motion for rare onboarding/milestone moments |
| 16 | **Doherty threshold** | Show immediate visual feedback or optimistic state within `< 400ms` so the interface feels instantaneous |
| 17 | **Fitts's law** | Make primary targets generously sized (`>= 44px` on touch) and placed near natural cursor/thumb rest zones |
| 18 | **Hick's law** | Limit visible choices per step/menu so progressive reveal reduces decision friction |
| 19 | **Von Restorff effect** | Give the single primary CTA or recommended tier distinct contrast/motion weight while keeping peers quiet |
| 20 | **Peak-end rule** | Polish the moments users remember most: initial load/hero reveal and completion/success confirmation |

## Design References
- `supply.madebyoversight.com` (`/components`, `/sections`), `60fps.design`, `scrolltide.co`, `godly.website`, `devault.design`, `inspora.design`, `on.design`, `backgrounds.supply`, `grainient.supply`, `3dicons.co` (inspiration only—adapt to `DESIGN.md` tokens, never copy brand identity).

## Checklist
- [ ] Motion serves hierarchy, feedback, or navigation
- [ ] Timing and easing use project tokens
- [ ] Hover effects wrapped in `@media (hover: hover)` and reduced-motion fallback verified
- [ ] Bundle impact checked (lazy-load heavy motion/3D sections)
