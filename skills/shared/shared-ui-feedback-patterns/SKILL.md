---
name: shared-ui-feedback-patterns
description: Cross-platform catalog of 40 UI feedback and control patterns (10 Empty States, 10 Notification Toasts, 10 Progress Bars, 10 Toggle Switches) for web, mobile, and desktop apps.
platform: shared
sections: [ui, feedback, loading, settings, forms, empty-states]
tags: [ui, empty-states, toasts, progress, toggles, feedback, ux]
requires: [shared-design-tokens]
---

# Shared UI Feedback & Control Patterns

Platform-agnostic UX patterns for **web, mobile, and desktop**. Implement with native platform primitives (HTML/CSS on web, Flutter/React Native/Compose on mobile, Tauri/Electron UI on desktop) using `DESIGN.md` tokens and reduced-motion fallbacks.

## 10 Empty States
| # | Pattern | Use case | Key element |
|---|---|---|---|
| 1 | **Inbox Zero** | All read / cleared | Calm confirmation + optional primary compose CTA |
| 2 | **No Results** | Empty search/filter | Show query + "Clear filters" / suggested terms |
| 3 | **Empty Cart** | E-commerce basket | Friendly copy + "Browse catalog" CTA |
| 4 | **No Tasks** | Todo / sprint board | Celebration cue + "Add task" button |
| 5 | **Offline** | No network | Cached data note + manual "Retry" action |
| 6 | **First Project** | New workspace | Template cards + blank-start button |
| 7 | **No Messages** | Chat / DM thread | Prompt starter + "Start conversation" CTA |
| 8 | **Empty Folder** | Media / file manager | Upload button + quick explanation |
| 9 | **No Alerts** | Notification center | Quiet confirmation + link to notification settings |
| 10 | **Drop Zone** | File uploader | Clear dashed border, accepted formats & size limit |

## 10 Notification Toasts
| # | Pattern | Best for | Key behavior |
|---|---|---|---|
| 1 | **Slide In** | Standard save/update | Edge slide + auto-dismiss (`3–5s`), pause on hover/focus |
| 2 | **Stacked** | Rapid bursts of events | Depth-scaled stack, expand on hover/tap |
| 3 | **Progress Toast** | Uploads/exports | Determinate fill + cancel/view action |
| 4 | **Confetti Success** | First sale / milestone | Subtle burst (skip on reduced motion) |
| 5 | **Dynamic Island** | Live status pill | Compact expanding pill from top-center |
| 6 | **Undo Toast** | Destructive actions | "Deleted · **Undo**" (`5–8s` grace window) |
| 7 | **Error Shake** | Failed submit/auth | Error token border + short damped shake + clear fix |
| 8 | **Bubble Pop** | Incoming chat ping | Soft scale-in avatar bubble + reply affordance |
| 9 | **Ticker** | Live social/activity | Single-line subtle feed strip |
| 10 | **Achievement Unlock** | Streaks / gamification | Badge icon + title + concise reward line |

## 10 Progress Bars
| # | Pattern | Best for |
|---|---|---|
| 1 | **Gradient Glow** | Uploads, AI generation |
| 2 | **Candy Stripes** | Active background installs |
| 3 | **Battery Cells** | Device charge, quota, stepped strength |
| 4 | **Step Dots** | Checkout, multi-step wizards |
| 5 | **Ring** | Daily goals, circular gauges |
| 6 | **Liquid Tank** | Storage, capacity, fun counters |
| 7 | **Rocket Track** | Launch/onboarding milestones |
| 8 | **Terminal ASCII** | CLI/dev/build dashboards |
| 9 | **XP Level Up** | Learning, streaks, loyalty tiers |
| 10 | **Checklist** | Profile completion, setup tasks |

## 10 Toggle Switches
| # | Pattern | Notes |
|---|---|---|
| 1 | **iOS Classic** | Clean track fill + smooth thumb slide |
| 2 | **Day & Night** | Sun/moon theme switcher |
| 3 | **Neon** | High-contrast dark-mode hardware accent |
| 4 | **Squishy** | Subtle thumb stretch while dragging/tapping |
| 5 | **Morph Check** | Thumb cross-fades X ↔ checkmark |
| 6 | **Jelly** | Gentle spring overshoot (keep subtle) |
| 7 | **Retro Switch** | Tactile rocker/button aesthetic |
| 8 | **Liquid** | Smooth gooey/blend fill across track |
| 9 | **Icon Swap** | Mute/unmute, grid/list, play/pause toggle |
| 10 | **Lamp Pull** | Playful cord-pull light/dark switch |

## Checklist
- [ ] Every empty state includes a clear reason + next actionable CTA
- [ ] Toasts announce via live region (`aria-live="polite"` / platform equivalent) and pause on focus/hover
- [ ] Determinate progress uses accessible min/max/value semantics
- [ ] Toggles expose checked state, keyboard/tap parity (`>= 44px` touch target), and reduced-motion fallbacks
