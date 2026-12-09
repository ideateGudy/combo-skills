# Section CI and Test Isolation

> Prepared with Superpowers brainstorming and writing plans before implementation.

**Goal:** Make completed-section evidence scoped to the files a section verified, exercise package-manager launch behavior across supported operating systems, harden GitHub Actions supply-chain pins, and make the test suite easier to maintain.

## Tasks
- [x] Add explicit `--path` scopes to section verification, store them with evidence, hash only those paths, and have doctor reuse/cache current fingerprints by scope. Cover disjoint sections where changing one scope leaves the other current; update docs and harness lifecycle tests.
- [x] Configure real nested-workspace smoke tests for supported package managers on Windows, macOS, and Linux, keeping only combinations supported by each package manager and setup action. Run npm and pnpm smoke tests locally; the CI matrix covers all four managers on all three operating systems.
- [x] Pin GitHub Actions to verified full commit SHAs, add Dependabot updates for GitHub Actions and npm, and configure workflow syntax validation in CI.
- [x] Split `tests/cli.test.mjs` by feature area with shared helpers while preserving all existing assertions and making `npm test` discover the files.
- [x] Run tests, skill validation, strict audit, local package-manager smoke tests, inspect the complete diff, and update this plan. Local actionlint execution was unavailable because Go is not installed; CI now runs the pinned actionlint release.
