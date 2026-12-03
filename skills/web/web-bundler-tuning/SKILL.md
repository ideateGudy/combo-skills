---
name: web-bundler-tuning
description: Optimize Vite and Next.js Turbopack builds (code-splitting, dependency pre-bundling, env var safety, HMR, and bundle size). Use when configuring vite.config or next.config. Not for runtime API logic.
platform: web
sections: [build, performance, config]
tags: [vite, turbopack, nextjs, bundling, performance]
requires: []
---

# Web Bundler Tuning (Vite & Turbopack)

Ported from `affaan-m/ECC` (`vite-patterns` & `nextjs-turbopack`). Keep dev HMR instant and production bundles lean and leak-free.

## When to use
- Configuring `vite.config.ts` or `next.config.*`
- Splitting heavy vendor chunks, fixing CJS/ESM interop, or diagnosing slow builds / large JS bundles

## When NOT to use
- Runtime React state/render waterfalls (use `web-react`) or backend bundling

## Steps
1. **Enforce public env boundaries**: Only `VITE_*` (Vite) or `NEXT_PUBLIC_*` (Next.js) variables are safe for client bundles. Never inline server secrets into `define` or client config.
2. **Split heavy routes & vendors**: Lazy-load heavy routes/charts/editors with `React.lazy` / `next/dynamic` and configure `manualChunks` in Vite only for stable large vendors (avoid over-fragmenting into dozens of tiny chunks).
3. **Tree-shake & avoid barrel bloat**: Import directly from module paths when a barrel re-exports heavy icons/utilities, and inspect bundle composition with `rollup-plugin-visualizer` or `@next/bundle-analyzer`.
4. **Fix CJS/ESM & HMR issues cleanly**: Use `optimizeDeps.include` / `transpilePackages` only for packages that fail ESM interop; keep dev proxy rules scoped to `/api`.
5. **Verify production build output**: Check chunk sizes and run `npm run build && npm run preview` to confirm zero missing assets or env errors.

## Code / commands
```typescript
// vite.config.ts — clean vendor splitting without over-fragmentation
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
```

## Pitfalls
- Exposing server-only env vars in client `define` or `NEXT_PUBLIC_*`.
- Turning off source maps or minification in production without reason, or shipping unsplit 1MB+ vendor chunks.
- Using `import *` from huge icon/utility barrels that defeat tree-shaking.

## Checklist
- [ ] Zero server secrets exposed via `VITE_*` / `NEXT_PUBLIC_*` or `define`
- [ ] Heavy routes/components code-split with lazy/dynamic imports
- [ ] Production build succeeds cleanly with reasonable JS chunk budgets
