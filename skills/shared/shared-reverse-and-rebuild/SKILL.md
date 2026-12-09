---
name: shared-reverse-and-rebuild
description: Investigate a pasted link, app, video, or marketing funnel using the right REA tool (rea, craft-anything, rea-video, reverse-engineer-marketing), decompose findings into executable tasks, and rebuild in your preferred stack.
platform: shared
sections: [planning, architecture, reverse-engineering, build]
tags: [rea, craft-anything, rea-video, reverse-engineer, task-breakdown, rebuild]
requires: [shared-superpowers-brainstorming, shared-superpowers-writing-plans]
---

# Reverse-Engineer & Rebuild (`rea` -> Executable Tasks)

Turn any pasted link or reference software into a structured **Reconstruction Spec**, break it into **executable section tasks**, and rebuild it cleanly in your preferred language/framework.

## When to use
- User pastes a URL, app, video, or product reference and asks *"how does this work? rebuild it in `<my stack>`"*.
- User invokes `/combo-skills reverse <url-or-app>`.

## When NOT to use
- Greenfield project with no reference target (use the general build workflow).
- Bypassing paywalls, login gates, DRM, or anti-bot checks (strictly forbidden; inspect only public, shipped, or user-owned artifacts).

## Step 1: Pick the right REA tool for the target
| Target type | Best tool | Output |
|---|---|---|
| Web app, JS bundle, Electron, mobile/desktop binary | `morluto/rea` or `storytold/craft-anything` | Architecture, state/API contracts, UI/motion behavior |
| Video, commercial, coded/AI motion clip | `JuneYaooo/rea-video` | Shot-by-shot `VIDEO.md` breakdown & remake spec |
| Marketing site, landing funnel, SEO/growth flow | `dansugc/reverse-engineer-marketing` | Funnel, positioning, SEO, and page-flow spec |

## Step 2: Produce a concise Reconstruction Spec
Capture only what is needed to rebuild cleanly:
1. **Core user flows** (3–7 primary jobs the software performs).
2. **Data & API contracts** (entities, endpoints, state transitions).
3. **UI, layout & motion behavior** (key views, timings, interactions).
4. **Target stack mapping** (e.g. Next.js, Flutter/Dart, NestJS, Rust/Tauri, PostgreSQL) per user preference.

## Step 3: Break into executable tasks (`.agent/ACTIVE_SKILLS.md`)
Decompose the spec into small, independent tasks executed in order:
1. **Foundation & tokens**: scaffold target stack + `DESIGN.md` Design Brief + `shared-design-tokens`.
2. **Data & core logic**: schemas, API/state, right-sized data structures (`shared-dsa-and-simplicity`) + unit tests.
3. **UI sections (one at a time)**: layout, interactive states, motion/micro-animations + component tests.
4. **End-to-end verification**: critical flow E2E tests, `typecheck`, `lint`, `build`.

Each task must name: **Target files**, **selected skills and their roles** (for web UI design, use the required 3–5 designer/animator/UI-library mix), **Acceptance check**, and **Tests to write**.

## Step 4: Rebuild cleanly
- Write idiomatic code in the user's chosen language/framework—never copy minified/obfuscated source.
- Execute one task at a time: `build + write tests -> verify -> log -> commit`.

## Design References & Scope
- Use REA (`rea`, `craft-anything`, `rea-video`, `reverse-engineer-marketing`) only on public previews, demos, or user-authorized captures—never to bypass paywalls or copy proprietary code/brand identity.
- Reference directories: `godly.website`, `devault.design`, `inspora.design`, `on.design`, `supply.madebyoversight.com`, `cta.gallery`, `footer.design`, `scrolltide.co`, `60fps.design`.

## Checklist
- [ ] Only public, shipped, or user-owned artifacts inspected (no auth/paywall bypass)
- [ ] Right REA tool selected for the target type
- [ ] Spec decomposed into ordered, executable tasks in `.agent/ACTIVE_SKILLS.md`
- [ ] Rebuilt in target stack with `DESIGN.md` tokens, passing tests, and quality gates
