---
name: shared-motion-principles
description: Apply 20 platform-agnostic animation principles and UX motion laws (timing, easing, anticipation, rubber banding, interruptibility, Doherty threshold, Fitts's law, Hick's law, Von Restorff effect, Peak-end rule) to web, mobile, or desktop UI.
platform: shared
sections: [ui, motion, design-system, onboarding, feedback, transitions]
tags: [motion, animation, principles, ux, timing, easing, accessibility]
requires: [shared-design-tokens]
---

# Shared Motion Principles & UX Laws

Platform-agnostic motion fundamentals for **web, mobile, and desktop UI**. Pair with your platform's motion/UI skill (`web-motion-ui-craft`, `mobile-60fps-ui`, `mobile-reanimated-gestures`, or `desktop-ui-patterns`).

## 20 Animation Principles & UX Motion Laws

| # | Principle | Practical UI rule |
|---|---|---|
| 1 | **Squash and stretch** | Subtle volume-preserving `scaleX`/`scaleY` on playful bounces, toggles, or taps (keep restraint on serious UIs) |
| 2 | **Anticipation** | Brief micro-pullback or press-down (`scale(0.96)`) before launching a primary action or transition |
| 3 | **Staging** | Spotlight one focus element at a time (dim backdrop, soften secondary chrome) so the eye knows where to go |
| 4 | **Follow-through** | Trailing settle on child elements or badges (slight overshoot/spring) after the main container stops |
| 5 | **Slow in, slow out** | Use tokenized easing curves (`ease-out` for entrances, `ease-in` for exits)—avoid mechanical linear motion |
| 6 | **Arcs** | Move flying/floating badges or drag targets along subtle curved paths instead of rigid diagonal lines |
| 7 | **Secondary action** | Pair a primary move with a tiny reinforcing detail (e.g., press + subtle icon nudge or elevation shift) |
| 8 | **Timing** | Micro-feedback `120–200ms`, transitions `200–350ms`, large reveals `400–700ms`; faster = snappier, slower = heavier |
| 9 | **Exaggeration** | Reserve amplified pops/shakes strictly for high-signal states (error shake, milestone confetti), never routine nav |
| 10 | **Solid drawing** | Keep consistent 3D perspective, shadow direction, and volume during flips, tilts, sheets, and drawers |
| 11 | **Staggering** | Cascade list/grid reveals with short `30–60ms` offsets (cap total stagger so long lists never feel sluggish) |
| 12 | **Origin awareness** | Anchor scale/transform origin to the trigger element so menus, sheets, and tooltips expand from where the user tapped |
| 13 | **Rubber banding** | Add gentle damped resistance at scroll/drag boundaries instead of harsh dead stops |
| 14 | **Interruptible motion** | Ensure users can reverse, close, or re-trigger animations mid-flight without waiting for timers to finish |
| 15 | **Frequency of use** | Keep 100×/day actions near-instant and minimal; reserve richer motion for rare onboarding/milestone moments |
| 16 | **Doherty threshold** | Show immediate visual feedback or optimistic state within `< 400ms` so the interface feels instantaneous |
| 17 | **Fitts's law** | Make primary targets generously sized (`>= 44px` on touch) and placed near natural cursor/thumb rest zones |
| 18 | **Hick's law** | Limit visible choices per step/menu so progressive reveal reduces decision friction |
| 19 | **Von Restorff effect** | Give the single primary CTA or recommended tier distinct contrast/motion weight while keeping peers quiet |
| 20 | **Peak-end rule** | Polish the moments users remember most: initial load/hero reveal and completion/success confirmation |

## Checklist
- [ ] Every animation obeys timing/easing tokens and honors reduced-motion preferences
- [ ] Frequent interactions stay fast and interruptible; high-signal moments carry richer motion
- [ ] Primary targets satisfy Fitts's law (`>= 44px` touch / easy cursor reach) and Doherty threshold (`< 400ms` feedback)
- [ ] Origin, staging, and visual hierarchy guide attention without clutter
