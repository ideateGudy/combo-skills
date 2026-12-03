---
name: web-e2e-playwright
description: Build stable Playwright E2E test suites using Page Object Model, deterministic locators, and flaky-test prevention. Use when testing critical web flows or fixing flaky CI runs. Not for pure unit tests.
platform: web
sections: [testing, e2e, checkout, auth]
tags: [playwright, e2e, testing, pom]
requires: [shared-testing]
---

# Playwright E2E Testing

Ported from `affaan-m/ECC` (`e2e-testing`). Build fast, deterministic end-to-end tests for critical user journeys.

## When to use
- Verifying critical user flows (auth, checkout, onboarding, form submission)
- Setting up Playwright in a web project or fixing flaky CI E2E tests

## When NOT to use
- Testing pure utility functions or isolated component logic (use Vitest/Jest unit tests)

## Steps
1. **Organize tests & Page Objects**: Keep specs in `tests/e2e/<feature>/` and reusable page interactions in Page Object classes (`tests/pages/`).
2. **Use resilient locators**: Prefer `getByRole`, `getByLabel`, or `data-testid` over fragile CSS/XPath selectors.
3. **Eliminate flakiness**:
   - Never use `waitForTimeout(ms)`. Wait on web-first assertions (`await expect(locator).toBeVisible()`) or `page.waitForResponse(...)`.
   - Isolate auth state using Playwright `storageState` fixtures instead of logging in via UI in every test.
4. **Configure CI artifacts**: Enable `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, and `retries: process.env.CI ? 2 : 0`.
5. **Verify accessibility & responsiveness**: Assert key views at desktop (`1280x800`) and mobile (`375x812`) viewports with zero console/page errors.

## Code / commands
```typescript
import { test, expect } from '@playwright/test';

test('user can sign in and see dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('user@example.com');
  await page.getByLabel('Password').fill('correct-horse-battery');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});
```
```bash
npx playwright test
npx playwright show-report
```

## Pitfalls
- Using `waitForTimeout` instead of event/assertion-based waiting.
- Sharing mutable database state across parallel test workers.
- Coupling tests to copy/styling details that change frequently.

## Checklist
- [ ] Critical user journeys covered with Page Object Model or clean helpers
- [ ] Zero `waitForTimeout` calls; web-first assertions used
- [ ] `trace: 'on-first-retry'` and `screenshot: 'only-on-failure'` configured
- [ ] Tests pass across consecutive runs without flakiness
