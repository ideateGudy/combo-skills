---
name: web-popups-and-errors
description: Web catalog of 20 overlay and error-route patterns (10 Popup Designs, 10 404 Pages) with focus trapping, Escape dismissal, and ethical consent UX.
platform: web
sections: [modals, popups, consent, 404, errors, feedback]
tags: [popups, modals, cookie-banner, 404, errors, command-menu, share-sheet]
roles: [designer]
requires: [shared-design-tokens]
---

# Web Popups, Modals & 404 Pages

Accessible overlay and error-page patterns. Every modal traps focus, restores focus on close, closes on `Escape`, and avoids manipulative dark patterns.

## 10 Popup Designs
| # | Pattern | Rule / use case |
|---|---|---|
| 1 | **Cookie Banner** | Equal visual weight for **Reject / Only needed** and **Accept all** |
| 2 | **Newsletter** | Calm value prop + easy dismiss (no guilt-trip close copy) |
| 3 | **Spin to Win** | Playful promo opt-in (only when genuinely random & fair) |
| 4 | **Exit Intent** | Desktop-only gentle reminder; show once per session |
| 5 | **Hold to Delete** | Press-and-hold destructive confirm + keyboard alternative |
| 6 | **Paywall** | Transparent benefits, price, and cancel terms |
| 7 | **Success Burst** | Payment/action confirmation + clear next CTA |
| 8 | **Rate Us** | Honest rating prompt (no review gating—link directly to Google/store) |
| 9 | **Command Menu** | `Cmd/Ctrl + K` keyboard-first action launcher |
| 10 | **Share Sheet** | Copy link + native share targets with "Copied" feedback |

## 10 404 Pages
| # | Pattern | Tone |
|---|---|---|
| 1 | **Lost Astronaut** | Dark playful space scene + "Take me home" |
| 2 | **Unplugged** | Disconnected cord graphic + home CTA |
| 3 | **Glitch** | Crisp developer/cyber signal-lost look |
| 4 | **Brick Breaker** | Optional mini-game for playful brands |
| 5 | **Melting** | Bold editorial typographic distortion |
| 6 | **Flashlight** | Pointer spotlight reveal (desktop-only, always legible on mobile/reduced motion) |
| 7 | **Falling Letters** | Physics-dropped `PAGE NOT FOUND` text |
| 8 | **No Signal** | Retro TV static screen + "Change channel" home button |
| 9 | **Paper Plane** | Calm sky illustration + return CTA |
| 10 | **Treasure Map** | Dashed route path pointing back home |

## Checklist
- [ ] Modals use `role="dialog"`, `aria-modal="true"`, focus trap, `Escape` close, and focus restore
- [ ] Cookie consent gives equal clarity to accept and reject options
- [ ] Rate Us prompts never gate negative reviews away from public platforms
- [ ] Every 404 page keeps a clear primary navigation link back home and works on mobile/reduced motion
