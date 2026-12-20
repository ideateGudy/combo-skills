---
name: web-conversion-sections
description: Web catalog of 40 conversion and monetization section patterns (10 Coming Soon Pages, 10 Pricing Sections, 10 Review Sections, 10 Checkout Pages) built with design tokens and honest UX.
platform: web
sections: [pricing, reviews, checkout, waitlist, landing, marketing, conversion]
tags: [pricing, reviews, checkout, waitlist, coming-soon, conversion, saas, ecommerce]
roles: [designer]
requires: [shared-design-tokens]
---

# Web Conversion Sections

Token-bound section patterns for SaaS, e-commerce, and launch pages. Never ship fake reviews, fake urgency countdowns, or dark-pattern checkouts—use real verified data and transparent pricing.

## 10 Coming Soon Pages
| # | Pattern | Best for |
|---|---|---|
| 1 | **Flip Countdown** | Fixed launch date + email capture |
| 2 | **Waitlist Count** | Live signup total + avatar stack |
| 3 | **Blurred Peek** | Teased product screenshot unlocking on launch |
| 4 | **Rocket Fuel** | Goal-based community signup meter |
| 5 | **Typewriter** | Minimal teaser headline + inline waitlist |
| 6 | **Glitch Reveal** | Developer/gaming drops |
| 7 | **Referral Ladder** | Queue position + shareable invite link |
| 8 | **Gradient Orb** | Calm AI/product launch hero |
| 9 | **Daily Teasers** | Launch-week feature unlock timeline |
| 10 | **Early Price** | Transparent founding-member offer |

## 10 Pricing Sections
| # | Pattern | Best for |
|---|---|---|
| 1 | **Classic Three** | Free / Pro / Team with highlighted middle tier |
| 2 | **Yearly Toggle** | Monthly ↔ annual billing switch with savings pill |
| 3 | **Popular Glow** | Dark-mode SaaS highlighting recommended plan |
| 4 | **Price Slider** | Usage-based tier estimator |
| 5 | **Comparison Table** | Side-by-side feature matrix (scrolls inside wrapper) |
| 6 | **Dark Premium** | Single high-ticket / founder membership card |
| 7 | **Single Plan** | All-inclusive transparent price |
| 8 | **Pay What You Want** | Creator/digital goods with preset pills |
| 9 | **Credits Calculator** | Token/credit pack stepper + instant total |
| 10 | **Lifetime Deal** | One-time license with real availability cap |

## 10 Review Sections
| # | Pattern | Best for |
|---|---|---|
| 1 | **Marquee Wall** | Dual-row horizontal quotes (include Pause toggle) |
| 2 | **Tweet Card** | Social post card with verified handle & date |
| 3 | **Big Quote** | Single editorial pull-quote + attribution |
| 4 | **Video Review** | Poster-first customer clip with captions |
| 5 | **Rating Summary** | Overall score + 5★–1★ bar breakdown (pair with Google Reviews link when applicable) |
| 6 | **Stacked Cards** | Interactive deck cycling verified quotes |
| 7 | **Result Metric** | Quantified outcome (`+212%`) + short quote |
| 8 | **Text Screenshot** | Clean chat/message endorsement card |
| 9 | **Before / After** | Side-by-side outcome + customer quote |
| 10 | **Avatar Orbit** | Community count ringed by member avatars |

## 10 Checkout Pages
| # | Pattern | Best for |
|---|---|---|
| 1 | **One-Page Classic** | Fast low-friction SaaS/single-item checkout |
| 2 | **Progress Steps** | Cart → Shipping → Payment stepper |
| 3 | **One-Tap Pay** | Wallet/Apple Pay/Google Pay express flow |
| 4 | **Live Card** | Interactive card preview mirroring inputs |
| 5 | **Urgency** | Real reservation timer (never fake) |
| 6 | **One-Click Upsell** | Clear optional add-on checkbox (never pre-checked dark pattern) |
| 7 | **Dark Premium** | Editorial club/membership checkout |
| 8 | **Promo Code** | Inline coupon input + live discount line |
| 9 | **Plan Toggle** | Monthly/annual switch right inside checkout |
| 10 | **Thank You Page** | Clear receipt + next 3 onboarding steps |

## Checklist
- [ ] All reviews, ratings, counters, and urgency timers use real data (never fabricated)
- [ ] Pricing uses `tabular-nums`, clear billing period, and accessible toggle/slider labels
- [ ] Checkout never pre-checks paid upsells and provides clear error/confirmation states
- [ ] Comparison tables scroll inside their own `overflow-x: auto` container
- [ ] Colors, spacing, radii, and motion use `DESIGN.md` tokens
