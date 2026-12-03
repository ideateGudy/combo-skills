---
name: web-logo-design
description: Design and build a clean, scalable inline SVG logo (and favicon) for frontend projects that don't have one. Covers brief, 3 distinct concepts, black-first geometry, 16px legibility, and light/dark tone="auto". Not for raster-only illustration.
platform: web
sections: [logo, branding, navigation, header]
tags: [logo, svg, branding, favicon, identity]
requires: []
---

# Web Logo Design (Inline SVG)

Distilled from [`kaankiziltug/logo-design-skill`](https://github.com/kaankiziltug/logo-design-skill). Create an ownable, crisp SVG mark + wordmark when a frontend project has no existing logo.

## When to use
- Starting a frontend project (dashboard, SaaS, landing page, admin panel) that lacks a logo
- Replacing a generic placeholder icon or text-only navbar brand with a deliberate SVG mark

## When NOT to use
- The client already provided final brand SVG/PNG logo files

## Steps
1. **Lock a 1-minute brief**: Exact brand name spelling, what the product does, 3–5 brand adjectives, and category clichés to avoid (e.g., generic globes, shields, sparkles, or lightning bolts).
2. **Pick 3 distinct concept directions** across mark types (e.g., geometric monogram, abstract symbol, or bespoke wordmark) and recommend the strongest one before finalizing.
3. **Build in pure SVG, black-first (`currentColor`)**:
   - Use simple, explicit geometric primitives (`<path>`, `<circle>`, `<rect>`, `<polygon>`) on a clean integer `viewBox` (e.g. `0 0 32 32`).
   - Avoid `<text>` inside the mark, raster `<image>`, blur/drop-shadow filters, and tiny sub-pixel details that vanish at `16px`.
4. **Support light & dark mode (`tone="auto"`)**: Use `fill="currentColor"` / `stroke="currentColor"` (plus at most 1 brand accent if needed) so the logo adapts cleanly in both light headers and dark bands.
5. **Export favicon & verify at 16px + 64px**: Save a standalone `public/favicon.svg` (or `src/app/icon.svg`) and inspect the mark at `16px` (tab size) and `64px` (header size) to confirm crispness.

## Code / commands
```tsx
export function BrandLogo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-[var(--ink)]">
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className="h-7 w-7 shrink-0">
        <rect x="3" y="3" width="26" height="26" rx="7" stroke="currentColor" strokeWidth="2.5" />
        <path d="M11 21V11l10 10V11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-semibold tracking-tight text-base">BrandName</span>
    </span>
  );
}
```

## Pitfalls
- Using AI-cliché sparkles, shields, or overly intricate paths that blur into a smudge at `16px`.
- Hardcoding `#000000` or `#ffffff` instead of `currentColor` (breaks on dark/light mode toggle).
- Shipping a `<text>`-based SVG that breaks when the font isn't loaded.

## Checklist
- [ ] Concept avoids category clichés and matches brand adjectives
- [ ] Pure vector geometry (no `<text>` in mark, no rasters, no heavy filters)
- [ ] Uses `currentColor` for seamless light/dark mode (`tone="auto"`)
- [ ] Legible at `16px` favicon size and `32px–64px` navbar size
