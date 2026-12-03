---
name: desktop-e2e-testing
description: End-to-end testing for desktop apps (Tauri, Electron, Windows native UIA/pywinauto). Use when verifying desktop window lifecycle, menus, IPC flows, or CI desktop E2E. Not for pure web or mobile apps.
platform: desktop
sections: [testing, e2e, packaging]
tags: [desktop, e2e, playwright, pywinauto, uia]
requires: [shared-testing]
---

# Desktop E2E Testing

Ported from `affaan-m/ECC` (`windows-desktop-e2e`). Verify desktop window lifecycle, native menus, shortcuts, and IPC flows end-to-end.

## When to use
- Testing Tauri, Electron, or Windows native (WPF/WinForms/Qt) desktop apps
- Verifying window state restoration, tray/menu actions, or IPC round-trips
- Setting up desktop E2E in CI (`windows-latest` / `ubuntu-latest` with Xvfb)

## When NOT to use
- Browser-only web apps (use `web-e2e-playwright`)
- Pure Rust/TypeScript unit logic that doesn't require a launched window

## Steps
1. **Pick the automation driver**:
   - **Electron**: Playwright `_electron.launch({ args: ['.'] })` to drive the renderer and inspect main-process state.
   - **Tauri**: WebDriver (`tauri-driver`) + WebdriverIO/Playwright against the packaged binary.
   - **Windows Native (WPF/WinForms/Qt)**: `pywinauto` with `backend="uia"`, targeting stable `AutomationId` (`x:Name` in WPF, `AccessibleName` in WinForms).
2. **Add stable testability IDs**: Assign explicit `data-testid` (HTML layer) or `AutomationId` (native layer) to every interactive control before writing tests.
3. **Test desktop-specific contracts**: Launch/quit cleanly, window resize/restore, keyboard shortcuts, menu/tray triggers, and validated IPC calls.
4. **Isolate user data**: Point `userData` / app-config paths to a temp directory per test run so tests never mutate the developer's local profile.
5. **Capture failure artifacts**: Save screenshots and app logs on failure; run under `xvfb-run` on headless Linux CI.

## Code / commands
```typescript
// Electron + Playwright E2E skeleton
import { _electron as electron, test, expect } from '@playwright/test';

test('launches main window and renders title', async () => {
  const app = await electron.launch({ args: ['.'] });
  const win = await app.firstWindow();
  await expect(win).toHaveTitle(/MyApp/);
  await app.close();
});
```

## Pitfalls
- Relying on screen coordinates or `sleep()` instead of UIA/DOM element readiness.
- Leaving orphaned desktop processes running after a failed test (always close in `finally` / `afterEach`).
- Polluting the host OS user profile instead of using an isolated temp `userData` dir.

## Checklist
- [ ] Stable `data-testid` or `AutomationId` attributes on interactive controls
- [ ] Isolated temp profile/userData directory used per test run
- [ ] Window lifecycle, shortcuts, and IPC boundary flows verified
- [ ] App process cleanly terminated in teardown even on failure
