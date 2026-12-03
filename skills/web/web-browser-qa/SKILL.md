---
name: web-browser-qa
description: Automated exploratory UI verification using browser automation (console errors, network 4xx/5xx, click-path checks, 3-breakpoint screenshots, Core Web Vitals). Use before shipping web UI. Not for unit tests.
platform: web
sections: [qa, verification, ui]
tags: [qa, browser, visual, cwv, smoke-test]
requires: []
---

# Browser QA & Click-Path Audit

Ported from `affaan-m/ECC` (`browser-qa` & `click-path-audit`). Verify rendered pages like a real user before declaring a web section done.

## When to use
- After building or modifying a web page, form, navigation, or auth flow
- Before shipping a PR or release to catch broken links, console errors, and layout overflow

## When NOT to use
- Backend-only APIs or pure unit-test logic
- Running destructive/mutating journeys (checkout, delete) against production URLs (use staging + test credentials only)

## Steps
1. **Smoke check**: Open the target URL in a real browser; verify 0 uncaught console/page errors and 0 unexpected 4xx/5xx network responses.
2. **Click-path & form audit**: Click every nav link/CTA (no dead links or 404s); submit forms with valid *and* invalid inputs to verify both success and error states.
3. **Responsive & overflow check**: Inspect at `375px` (mobile), `768px` (tablet), and `1440px` (desktop); verify zero horizontal overflow and no clipped text/controls.
4. **Core Web Vitals check**: Verify LCP < 2.5s, CLS < 0.1, INP < 200ms on the built production bundle.
5. **Verdict**: Emit an explicit `SHIP` or `DO-NOT-SHIP` summary with exact failing URLs/selectors if any.

## Code / commands
```bash
# Always test against production build (not dev server) for accurate CWV
npm run build && npm run preview
```

## Pitfalls
- Running QA only at 1440px desktop width and missing mobile overflow.
- Using real production user credentials or mutating production data during QA.
- Reporting "PASS" when a baseline or state wasn't actually exercised.

## Checklist
- [ ] Zero uncaught console errors and 0 unexpected 4xx/5xx responses
- [ ] All nav links, forms (valid + invalid), and interactive states exercised
- [ ] Verified at 375px, 768px, and 1440px with zero horizontal scroll
- [ ] Core Web Vitals within target (LCP < 2.5s, CLS < 0.1, INP < 200ms)
