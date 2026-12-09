# Executable Section Evidence and CI

> Prepared with Superpowers brainstorming and writing plans before implementation.

**Goal:** Make section completion depend on real configured command results, catch source changes outside each section's declared scope, pin CI package-manager versions, and safely parallelize the feature-based test suite.

## Tasks
- [ ] Extend section plans with required source scopes and a planning revision; preserve them through status changes. Reject completion when changed source files since planning fall outside the declared scopes.
- [ ] Replace caller-asserted `--check id=passed` with repeated `--check <configured-id>` commands. Run only local command gates, persist exit code, duration and command fingerprint, and have doctor reject fabricated or stale results.
- [ ] Pin exact package-manager versions in the cross-platform CI matrix, assert the selected versions, and document the update path.
- [ ] Remove root-mutating validation/audit tests from `npm test`, keep those as explicit CI steps, and let isolated test files run concurrently.
- [ ] Run tests, validation, strict audit, local manager smoke tests, inspect changes, and update this plan. The cross-platform CI matrix and actionlint job require a GitHub Actions run to confirm remotely.
