---
name: shared-app-flows
description: Cross-platform catalog of 30 core app flow patterns (10 Onboarding Screens, 10 Login Screens, 10 Search Bars) for web, mobile, and desktop apps.
platform: shared
sections: [onboarding, auth, login, search, navigation, setup]
tags: [onboarding, login, auth, search, flows, ux]
requires: [shared-design-tokens]
---

# Shared App Flows (Onboarding, Login & Search)

Platform-agnostic UX patterns for **web, mobile, and desktop**. Pair with your stack's auth/form skills (`web-auth-security`, `mobile-react-native-patterns`, etc.) for real security and validation.

## 10 Onboarding Screens
| # | Pattern | Best for |
|---|---|---|
| 1 | **Welcome Swipe** | 3-card value intro with Skip + dot indicators |
| 2 | **Pick Goals** | Multi-select chips to personalize the workspace |
| 3 | **Progress Steps** | Numbered setup flow (`1 of 4`) |
| 4 | **Avatar Builder** | Quick color/style profile personalization |
| 5 | **Checklist** | Post-signup actionable "Get started" list |
| 6 | **Chat Setup** | Conversational step-by-step intake |
| 7 | **Spotlight Tour** | Guided highlight over real UI (always dismissible) |
| 8 | **Plan Picker** | Transparent free/pro/team tier selector |
| 9 | **Permission Ask** | Pre-prompt explaining *why* before OS dialog |
| 10 | **Celebration** | Crisp completion state + "Go to dashboard" CTA |

## 10 Login Screens
| # | Pattern | Best for |
|---|---|---|
| 1 | **Split Image** | Desktop/web auth with editorial side visual |
| 2 | **Glass Card** | Translucent card over calm gradient/photo |
| 3 | **Magic Link** | Passwordless email flow with inbox hint |
| 4 | **Passkey** | Biometric / WebAuthn one-tap sign-in |
| 5 | **Watching Eyes** | Playful mascot tracking input focus (hides on password) |
| 6 | **Social Buttons** | Google / Apple / GitHub SSO first |
| 7 | **Code Input** | 6-digit OTP boxes with paste + auto-advance |
| 8 | **Dark Neon** | Developer / cyber / gaming apps |
| 9 | **Minimal** | Centered single-field clean card |
| 10 | **Illustrated** | Warm consumer/education brand art |

## 10 Search Bars
| # | Pattern | Best for |
|---|---|---|
| 1 | **Expanding Icon** | Minimal headers expanding on click/tap |
| 2 | **Spotlight Glow** | Command-style centered launcher |
| 3 | **Rotating Hint** | Cycling placeholder examples |
| 4 | **Live Results** | Instant debounced dropdown hits |
| 5 | **Voice Search** | Mic button with active listening wave |
| 6 | **Filter Chips** | Inline price/category/status pills |
| 7 | **Gradient Border** | High-visibility AI/global search input |
| 8 | **Recent + Trending** | Zero-query discovery dropdown |
| 9 | **Image Results** | Visual thumbnails for e-commerce/media |
| 10 | **Ask AI** | Natural-language Q&A returning cited answer |

## Checklist
- [ ] Onboarding supports Skip, Back, and saves progress without trapping users
- [ ] Login uses real accessible labels, paste support on OTP boxes, and secure error messages (no account enumeration)
- [ ] Search debounces live queries, handles empty/error states, and supports keyboard navigation (Arrow/Enter/Esc)
- [ ] All colors, radii, spacing, and timings use `DESIGN.md` tokens
