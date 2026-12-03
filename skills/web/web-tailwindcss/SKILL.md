---
name: web-tailwindcss
description: Configure and use Tailwind CSS v4 (CSS-first @import "tailwindcss", @theme design tokens, @tailwindcss/vite or @tailwindcss/postcss). Use when styling web apps with Tailwind. Not for React Native or Flutter.
platform: web
sections: [ui, styling, design-system, layout]
tags: [tailwindcss, css, theme, tokens, styling]
requires: [shared-design-tokens]
---

# Tailwind CSS v4

Based on official [tailwindcss.com](https://tailwindcss.com) v4 documentation. Uses CSS-first configuration (`@import "tailwindcss"` + `@theme`) without `tailwind.config.js`.

## When to use
- Setting up Tailwind CSS v4 in Vite, Next.js, or PostCSS web projects
- Mapping `DESIGN.md` / `shared-design-tokens` into `@theme` CSS variables
- Styling responsive, accessible web components with utility classes

## When NOT to use
- React Native / Expo (use NativeWind / `StyleSheet` via `mobile-react-native-patterns`)
- Flutter / Dart (use `ThemeData` via `mobile-flutter-dart`)

## Steps
1. **Install the v4 plugin** matching your bundler:
   - **Vite**: `npm install tailwindcss @tailwindcss/vite` and add `tailwindcss()` to `plugins` in `vite.config.ts`.
   - **Next.js / PostCSS**: `npm install tailwindcss @tailwindcss/postcss postcss` and add `"@tailwindcss/postcss": {}` to `postcss.config.mjs`.
2. **Import Tailwind in your root CSS**: Replace legacy `@tailwind base/components/utilities;` directives with `@import "tailwindcss";`.
3. **Define design tokens in `@theme`**: Map your `DESIGN.md` tokens into `@theme { ... }` (`--color-*`, `--font-*`, `--breakpoint-*`, `--radius-*`) so Tailwind generates matching utilities (`bg-brand-primary`, `font-display`) automatically.
4. **Enforce token discipline**: Never invent arbitrary hex values (`bg-[#123456]`) in components—use `@theme` tokens, `focus-visible:` rings, and `motion-reduce:` variants.
5. **Verify**: Run `npm run build` and check that all utility classes compile with zero unused legacy config files.

## Code / commands
```css
/* src/index.css or src/globals.css */
@import "tailwindcss";

@theme {
  --color-brand-primary: #3b82f6;
  --color-brand-accent: #8b5cf6;
  --font-display: "Inter", sans-serif;
}
```

## Pitfalls
- Mixing Tailwind v3 `@tailwind base;` or `tailwind.config.js` `content: []` globs into a v4 setup (v4 uses automatic content detection).
- Hardcoding arbitrary colors (`text-[#...]`) instead of `@theme` tokens.
- Forgetting `motion-reduce:` on animations or `focus-visible:` on interactive controls.

## Checklist
- [ ] `@tailwindcss/vite` or `@tailwindcss/postcss` configured cleanly
- [ ] Root CSS uses `@import "tailwindcss";` and `@theme` tokens from `DESIGN.md`
- [ ] Zero arbitrary hardcoded hex/pixel values bypassing `@theme`
- [ ] Production build succeeds with all styles applied
