---
name: mobile-60fps-ui
description: Clean mobile UI, feedback states, and 60fps motion design inspired by 60fps.design (with optional 60fps MCP server integration). Pair with shared-design-tokens and mobile-flutter-dart or mobile-reanimated-gestures.
platform: mobile
sections: [ui, motion, onboarding, feedback, transitions]
tags: [60fps, mobile-ui, motion, micro-interactions, mcp, ios, android]
requires: [shared-design-tokens]
---

# Mobile 60fps UI & Motion Design

Clean mobile UI craft and purposeful 60fps micro-interactions, inspired by [60fps.design](https://60fps.design/) (`60fps-Design/plugin`). Pairs with `shared-design-tokens` for visual consistency and `mobile-flutter-dart` or `mobile-reanimated-gestures` for UI-thread execution.

## When to use
- Designing clean mobile screens, onboarding flows, bottom sheets, tab/card transitions, and interactive feedback states (`loading`, `success`, `empty`, `error`, `retry`).
- Defining a unified mobile motion & haptics system.

## When NOT to use
- Web or desktop projects (use `web-gsap-scrolltrigger` or CSS transitions).
- Pure backend/data tasks.

## Optional MCP Server (`60fps.design`)
If the user has a 60fps MCP license key, connect the hosted streamable HTTP server (`https://mcp.60fps.design/mcp` — see `mcp.json` in this skill folder) and use:
1. `60fps_search_shots` — search real shipped iOS/Android interactions by motion feel (not keywords).
2. `60fps_get_motion_breakdown` — extract start state, transition, end state, timing, and easing.
3. `60fps_get_motion_code` / `60fps_get_related_shots` — inspect reference implementation and translate timings to your stack (Flutter, React Native Reanimated, or SwiftUI).

*No 60fps MCP key?* Skip MCP calls and apply the built-in rules below directly.

## Steps
1. **Lock visual & motion tokens together**: alongside `shared-design-tokens`, define 3–4 motion presets in one file (`src/theme/motion.ts` or `lib/core/theme/motion.dart`):
   - **Tap / press**: `120–160ms`, scale `0.97`, ease-out (immediate tactile response).
   - **State / card / sheet**: `240–320ms`, critically damped spring (no excessive bounce).
   - **Screen / hero transition**: `300–400ms`, shared-axis or container transform.
2. **Design all 5 feedback states per feature**: every async flow must design `loading` (skeleton/shimmer, never layout-jumping spinners), `success` (subtle check + confirmation haptic only), `empty` (clear illustration/icon + single CTA), `error` (plain-language cause + `retry` button), and `disabled`.
3. **Animate with restraint**: animate **only** moments that explain hierarchy, spatial continuity, or state change. Leave static lists and body text still.
4. **Keep it 60fps on the UI thread**:
   - **Flutter**: `const` widgets, `AnimatedSwitcher` / `AnimationController` with `CurvedAnimation`, `RepaintBoundary` around heavy animated subtrees.
   - **React Native**: `react-native-reanimated` worklets animating `transform` and `opacity` only.
5. **Respect accessibility**: honor `MediaQuery.disableAnimations` (Flutter) / `AccessibilityInfo.isReduceMotionEnabled` (RN) with instant/fade fallbacks, and keep touch targets >= 44pt / 48dp.

## Pitfalls
- **Reference libraries**: `60fps.design` (interaction/motion feel), `getshipframe.com` (App Store / Play Store launch screenshots), `3dicons.co` (3D feature/empty-state icons).
- Bouncing springs on every button and list item (feels noisy, slows perceived speed).
- Animating layout properties (`width`, `height`, `top`, `padding`) instead of `transform`/`opacity`.
- Triggering haptics on scroll or hover instead of meaningful confirmations/errors.

## Checklist
- [ ] Paired with `shared-design-tokens` (no hard-coded colors, spacing, or ad-hoc durations)
- [ ] Motion presets centralized in one `motion` token file
- [ ] All 5 feedback states (`loading`, `success`, `empty`, `error`, `retry`) designed
- [ ] Animations run on the UI thread at 60fps (`transform`/`opacity` only)
- [ ] Reduced-motion fallback and >= 44pt/48dp touch targets verified
