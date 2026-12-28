---
name: shared-grill-me
description: Structured pre-execution interview that resolves missing product, design, color, multi-site inspiration, layout, and media/video prompt decisions one question at a time, then outputs DESIGN.md, MEDIA_PROMPTS.md, and section plans.
platform: shared
sections: [planning, discovery, design, media]
tags: [grill-me, interview, planning, discovery, design-brief, media-prompts]
requires: [shared-superpowers-brainstorming, shared-superpowers-writing-plans]
---

# Combo-Skills Grill-Me (Pre-Execution Interview)

Run a sharp, one-question-at-a-time discovery interview **before planning or execution** so nothing critical is guessed. Adapts to `web`, `mobile`, `desktop`, or `backend`—only ask branches relevant to the platform and **never re-ask** decisions already stated in the user's prompt.

## When to use
- Invoked via `/combo-skills grill-me <idea>` on a new empty folder or major new feature.
- When the user wants a thorough creative + technical interview before locking `DESIGN.md`, media prompts, and `.agent/ACTIVE_SKILLS.md` section plans.

## When NOT to use
- Small, fully specified edits or single-bug fixes (use `shared-superpowers-brainstorming` short path).
- Read-only repo audits (use `shared-project-audit`).

## Workflow
1. **Parse first (Step 0)**: List every fact already supplied (platform, stack, type, theme, motion, features, constraints) in 2–4 compact lines so the user sees you heard them. Do not ask about those again.
2. **Walk missing branches one question at a time**:
   - Use the host's structured question tool when available, otherwise concise numbered options.
   - Always include a **recommended default** tailored to the project.
   - Cover only missing, outcome-changing branches:
     1. **Audience, Goal & Brand Tone** — target user, primary CTA, personality (editorial, warm, minimal, luxury, playful, brutalist, technical).
     2. **Design Style, Typography & Icon Set** — visual direction (e.g., **Glassmorphism, Brutalism, Bento Grid, Y2K, Swiss Minimal, Dark SaaS, Claymorphism, Retro Terminal, Editorial, Neon Cyber**), font pairing feel, and **one professional icon library** (web/desktop: Lucide, Phosphor, Tabler, Heroicons; mobile: Material Symbols or SF Symbols).
     3. **Brand Colors, Theme Mode & Surface Cadence** — existing hex/palette or mood direction; light, dark, or both with `[data-theme]` toggle and `color-scheme`; **surface cadence** (single canvas, alternating tints, or airy light canvas punctuated by **one rounded dark contrast band**) and **density/whitespace** (airy editorial `clamp(5rem, 9vw, 8.5rem)` vs. balanced modern vs. compact product).
     4. **Inspirational References (optional, multi-site)** — ask for 1+ websites/apps for inspiration. **If none are provided**, suggest 2–3 fitting public references so the user can check them out first. Clean-room only: never copy brand identity, proprietary assets, or gated code.
     5. **Website Niche, Archetype & Section Vision** — present **niche-first combos** tailored to the user's idea (plus custom hybrid):
        - **Fashion / Couture / Luxury Brand** (editorial story, scroll-scrubbed reveal, lookbook, size/collection cards, WhatsApp/booking)
        - **Real Estate / Homes / Local Builder / Trade** (full-bleed or 3-card hero, Google rating badge, interactive 3D/isometric quote configurator, peeking project carousel, suburb/SEO detail cards, sticky-title 2-col FAQ)
        - **E-commerce / Shopify / Storefront** (collection filters, product gallery/3D viewer, variants, cart/checkout, reviews)
        - **Healthcare / Clinic / Local Service** (trust hero, specialty tabs, team cards, booking/live queue, Google Reviews)
        - **SaaS / AI / Analytics Dashboard** (marketing landing + pricing, or KPI/chart dashboard, auth, interactive onboarding)
        - **3D / Architecture / Robotics / Hardware** (WebGL viewer, exploded-to-assembled blueprint, wireframe morph, product specs)
        - **Hospitality / Travel / Portfolio / Creator** (layered-parallax magazine hero, gallery, bookings/inquiries, social proof)
        Then confirm exact section flow (e.g., Hero → Process/Story → 3D Configurator → Showcase Carousel → Suburb Cards → FAQ → Footer).
     6. **Visual, 3D & Media Strategy (Delegate Externally)** — static photos, **floating tilted Polaroid shots / inline circular photo chips**, cutout PNGs for layered text-behind-subject depth, looping ambient video, **scroll-scrubbed video / frame-by-frame image sequence** (`web-scroll-scrubbed-video`), **3D `.glb`/`.gltf` or isometric architectural cutaway models** (Three.js/R3F/Spline), or pure CSS/SVG. For anything the AI cannot generate directly, write **external delegation prompts & export specs** (Nano Banana, Omni, Veo, Kling, Runway, Midjourney, Meshy, Tripo3D, Spline, Blender) inside `assets/MEDIA_PROMPTS.md`.
     7. **Primary Lead / Conversion Mechanic & Motion** — simple contact/booking form vs. **interactive multi-step visual quote/brief configurator** (split-screen or modal: rotatable isometric/3D preview or swappable render left + image-card/swatch/suburb quiz right + contact brief capture at the final step + pinned real review quote). Also confirm micro-interaction intensity (`web-micro-interactions`), loading states (`web-loading-animations`), and optional UI sound feedback (`web-interface-sound`).
     8. **Functional Scope, Reviews & Assets** — static vs. auth/forms/checkout/CMS/SEO/API, existing logo/copy/fonts, performance or browser/device targets. **Ask if the business has a Google Business Profile** and wants a **Google Reviews / Ratings feature** (linking directly to the official Google review URL and/or displaying real verified ratings—no fake sample reviews, and no policy-violating review gating).
     9. **Legal, Security, Analytics & Email (Optional Add-ons)** — ask which of these to include (mark unneeded ones as skipped so they can be added later):
        - **Legal & Compliance:** **EULA** (End-User License Agreement for licensed/downloadable software), **TOS** (Terms of Service: acceptable use, liability limits), **Privacy Policy** (data collection/storage/protection aligned with **NDPA**, **GDPR**, and **CCPA**).
        - **Security & Authentication:** **2FA** (Two-Factor Authentication via authenticator app/TOTP or SMS with backup codes), **Admin Security** (strict access controls, RBAC, audit logging, and enforced MFA for admin dashboards).
        - **Analytics & Communication:** **PostHog** (open-source product analytics, feature usage, A/B tests, session recording with privacy/consent handling), **Resend** (transactional email API for verification links, password resets, and notifications).
3. **Skip irrelevant branches** (e.g., skip scroll-scrubbed video for `backend` or pure CLI tools; ask API/schema/auth/deployment branches instead).
4. **Generate the Pre-Execution Planning Pack** (write artifacts, do **not** edit application source files yet):
   - **`DESIGN.md` Design Brief & Section Blueprint** — fill locked style, tone, colors, light/dark mode, density/whitespace, surface cadence, primary conversion mechanic, fonts, icon library, references, layout vision, motion limits, and the **Section Blueprint table** (`Section | Layout Pattern | Surface | Focal Element | Copy Budget | Media Slot | Motion Role`). Recommend the closest token preset from `shared-design-tokens/templates/` (`editorial-airy`, `coastal-clean`, `minimal-product`, or `dark-luxury`).
   - **`assets/MEDIA_PROMPTS.md`** *(when external AI media, cutouts, video, scroll-sequences, isometric cutaways, or 3D assets are needed)* — provide copy-paste-ready prompts matched to the locked palette, lighting, and `rules/06-media-assets.md` naming:
     - Start frame & end frame prompts (consistent camera angle, subject, background matching theme) for smooth video or scroll-scrubbed image sequences.
     - **Isometric 3D cutaway / studio miniature prompts** (clean isolated ground matching the locked `--color-bg`, soft studio shadow, architectural/product accuracy) for Meshy, Tripo3D, Spline, Blender, or Nano Banana.
     - **Tilted Polaroid / finished-project photography prompts** (matching natural daylight, rounded editorial framing).
     - Video/motion prompt (camera move, pacing, subject action, seamless framing) for Nano Banana, Omni, Veo, Kling, Runway, etc.
     - Foreground transparent-cutout / depth-layer prompts (for layered text-behind-subject heroes) or **3D `.glb`/`.gltf` asset prompts & polycount/material specs** (for Meshy, Tripo3D, Spline, Blender).
     - Desktop (`16:9`) + mobile (`9:16`) variants + negative constraints (no text, watermarks, distorted anatomy, off-brand colors).
     - Exact drop-in filenames (`reference/<section>-<subject>-raw.mp4` → `public/<section>-<subject>-poster.jpg`, `public/models/<subject>.glb`, mobile variant, or FFmpeg all-intra conversion command note).
   - **Section Plan (`.agent/ACTIVE_SKILLS.md`)** — hand off to `shared-superpowers-writing-plans` and record each section with `plan.mjs --platform <p> --section "<name>" --skills <a,b> --reason "<why>" --path <scope> --target .` (using the required 3–5 designer/animator/library role mix for web UI design sections).
5. **Confirm & hand off to execution**: Present the final pre-execution plan in **two clear sections**:
   - **What the AI will execute** — ordered sections, assigned skills, `--path` scopes, and which pure-code sections can start immediately.
   - **Your manual steps (if any)** — exact file path to paste-ready prompts (`assets/MEDIA_PROMPTS.md`) for tools like Nano Banana, Veo, Kling, Runway, or Midjourney, the **exact drop-in folder and filename convention** (`reference/<section>-<subject>-raw.mp4` → `public/<section>-<subject>.<ext>`, `-mobile.<ext>`, `-poster.jpg`) so the AI can find them automatically, and any real-world inputs needed (e.g., official Google review URL, logo/brand files, API/env keys).
   Wait for the user's go-ahead (e.g., `/combo-skills build`)—pure-code sections can start in parallel while the user generates media.

## Checklist
- [ ] All facts from the initial prompt were extracted and not re-asked
- [ ] Missing branches asked one question at a time with recommended defaults
- [ ] Optional multi-site inspiration requested (or 2–3 public references suggested)
- [ ] Optional legal/security/analytics add-ons confirmed (EULA, TOS, Privacy Policy [NDPA/GDPR/CCPA], 2FA, Admin Security, PostHog, Resend)
- [ ] `DESIGN.md` Design Brief filled with locked style, colors, theme mode, density, surface cadence, conversion mechanic, type, one professional icon set, and Section Blueprint table
- [ ] `assets/MEDIA_PROMPTS.md` created when AI image/video/scroll-sequence/isometric-cutaway prompts were needed
- [ ] Final plan clearly separates **AI execution steps** from **user manual steps** (exact tool prompts + drop-in folder/filenames)
- [ ] Section plan handed to `shared-superpowers-writing-plans` and recorded via `plan.mjs` before any source edits
