---
name: shared-tdd-workflow
description: Enforce RED-GREEN-REFACTOR test-driven development with unit, integration, and E2E coverage. Use when building features, fixing bugs, or refactoring logic. Not for throwaway prototypes.
platform: shared
sections: [testing, feature, bugfix]
tags: [tdd, testing, quality, coverage]
requires: [shared-testing]
---

# TDD Workflow

Ported from `affaan-m/ECC` (`tdd-workflow`). Write failing tests before production code so behavior is specified and verified by evidence.

## When to use
- Implementing new business logic, API endpoints, or state transitions
- Fixing a bug (write a regression test that reproduces the bug first)
- Refactoring existing modules where behavior must remain invariant

## When NOT to use
- Pure visual/CSS layout tweaks with no logic
- Throwaway prototypes or spikes (delete or convert before shipping)

## Steps
1. **Detect runner & baseline**: Inspect `package.json` (or `pubspec.yaml`) to confirm the test runner (`vitest`, `jest`, `node --test`, `bun test`, `flutter test`). Never assume `npm test`.
2. **Map requirements to test cases**: List happy paths, boundary values, empty/null inputs, and error states.
3. **RED — Write failing tests first**: Write tests for the target behavior and run the test command to confirm they fail for the expected reason (missing implementation or wrong behavior, not syntax/import errors).
4. **GREEN — Minimal implementation**: Write the smallest change needed to make the failing tests pass. Do not over-engineer.
5. **REFACTOR — Clean up**: Remove duplication, clarify naming, and extract helpers while keeping all tests green.
6. **Verify coverage**: Run coverage and target 80%+ on new/modified modules.

## Code / commands
```bash
# Run targeted tests during RED/GREEN
npx vitest run path/to/file.test.ts
# Check coverage before finishing section
npx vitest run --coverage
```

## Pitfalls
- Writing tests *after* implementation (leads to tests that mirror bugs instead of requirements).
- Mocking everything — mock only external boundaries (network, clock, third-party SDKs), not the unit under test.
- Leaving skipped (`it.skip`) or relaxed assertions in place to force a green build.

## Checklist
- [ ] Failing test observed in RED phase before writing implementation
- [ ] Minimal implementation passes all tests in GREEN phase
- [ ] Edge cases, null/empty inputs, and error paths tested
- [ ] Coverage >= 80% on new/changed logic (or gap documented)
- [ ] Zero `.skip` or `.only` left in test files
