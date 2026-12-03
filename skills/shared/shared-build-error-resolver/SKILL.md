---
name: shared-build-error-resolver
description: Resolve TypeScript, bundler, and dependency build errors with minimal diffs and zero unrelated refactoring. Use when build or typecheck fails. Not for feature work or architectural redesigns.
platform: shared
sections: [debugging, build, ci]
tags: [typescript, build, debugging, minimal-diff]
requires: []
---

# Build Error Resolver

Ported from `affaan-m/ECC` (`build-error-resolver` agent). Fix broken builds and type errors with surgical, minimal diffs.

## When to use
- `tsc --noEmit`, `vite build`, `next build`, or `esbuild` fails
- Module resolution, import path, or tsconfig errors block progress

## When NOT to use
- Designing new features or refactoring architecture (use `shared-redesign-and-refactor` or `shared-dsa-and-simplicity`)

## Steps
1. **Collect all errors**: Run `npx tsc --noEmit --pretty --incremental false` and the build command to get the full error list.
2. **Categorize & prioritize**: Fix build-blocking config/import errors first, then type errors in shared types, then leaf call sites.
3. **Apply minimal diffs**:
   - Missing type -> add explicit annotation or narrow with a guard (`if (!x) return`).
   - `Object is possibly 'undefined'` -> optional chaining `?.` or explicit null check.
   - `Cannot find module` -> verify `tsconfig.json` `paths`, package installation, or relative extension.
   - `Type 'X' is not assignable to 'Y'` -> fix the boundary/type definition rather than casting `as any`.
4. **Re-run after each cluster**: Verify the fix clears the error without introducing new ones.
5. **Clear stale caches only if needed**: If errors contradict the current file on disk, clear `.next` / `dist` / `node_modules/.cache` and rebuild.

## Code / commands
```bash
npx tsc --noEmit --pretty --incremental false
npm run build
```

## Pitfalls
- Using `@ts-ignore` or `as any` to silence real type mismatches.
- Refactoring unrelated functions or renaming variables while fixing a build error.
- Editing generated files (`dist/`, `.next/`) instead of source files.

## Checklist
- [ ] Full `tsc --noEmit` passes with 0 errors
- [ ] Production build succeeds
- [ ] Zero `@ts-ignore` / `as any` workarounds introduced
- [ ] Diff is strictly minimal and touches only error-related lines
