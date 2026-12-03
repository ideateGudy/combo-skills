---
name: web-accessibility-audit
description: Implement and audit WCAG 2.2 AA accessibility (semantic HTML, form labels, ARIA, keyboard navigation, focus trapping, screen-reader support). Use when building or reviewing interactive web UI. Not for backend APIs.
platform: web
sections: [accessibility, forms, navigation, modals, ui]
tags: [a11y, wcag, aria, keyboard, focus]
requires: []
---

# Web Accessibility (a11y) Audit

Ported from `affaan-m/ECC` (`frontend-a11y` & `accessibility`). Build keyboard-navigable, screen-reader-friendly web interfaces.

## When to use
- Building or reviewing forms, modals/dialogs, dropdowns, tabs, tooltips, or navigation
- Fixing ESLint `jsx-a11y`, axe-core, or Lighthouse accessibility findings

## When NOT to use
- Non-UI backend services or mobile native apps (use mobile accessibility checks)

## Steps
1. **Use native semantics first**: Use `<button>`, `<a href>`, `<nav>`, `<main>`, `<header>`—never `<div onClick>` or `<span onClick>` for interactive controls.
2. **Pair form labels & errors**: Every `<input>`/`<select>`/`<textarea>` needs `<label htmlFor="id">` (or `aria-label`), `aria-required="true"` when required, and `aria-describedby` + `aria-invalid` linked to its error message.
3. **Wire keyboard & focus management**:
   - Modals/drawers trap focus while open, close on `Escape`, and restore focus to the trigger on close.
   - All interactive elements have a visible `:focus-visible` ring (never `outline: none` without replacement).
4. **Verify contrast & reduced motion**: Maintain >= 4.5:1 text contrast (3:1 large text/UI) and honor `prefers-reduced-motion: reduce`.
5. **Run automated + manual keyboard pass**: Tab through the entire flow without a mouse and run `axe-core` / Lighthouse.

## Code / commands
```tsx
<label htmlFor="email">
  Email <span aria-hidden="true">*</span>
</label>
<input
  id="email"
  type="email"
  required
  aria-required="true"
  aria-invalid={Boolean(error)}
  aria-describedby={error ? 'email-error' : undefined}
/>
{error && <p id="email-error" role="alert">{error}</p>}
```

## Pitfalls
- Removing focus outlines (`outline: none`) without providing a high-contrast `:focus-visible` ring.
- Using `aria-hidden="true"` on focusable elements or forgetting `aria-label` on icon-only buttons.
- Disconnected `<span className="error">` without `aria-describedby` / `role="alert"`.

## Checklist
- [ ] Zero clickable `<div>`/`<span>` elements; native `<button>`/`<a>` used
- [ ] All form inputs paired with `<label htmlFor>` and `aria-describedby` errors
- [ ] Full keyboard navigation works (`Tab`, `Enter`, `Space`, `Escape`) with visible focus
- [ ] Modals trap focus and restore focus on close
- [ ] Contrast >= 4.5:1 and Lighthouse/axe accessibility >= 95
