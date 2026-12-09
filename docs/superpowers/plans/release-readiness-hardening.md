# Release Readiness Hardening

> Prepared with Superpowers planning before implementation.

**Goal:** Make environment-scoped release status unambiguous, tie section evidence to the code and checks it covers, broaden cross-platform/package-manager coverage, and make doctor status enforceable in CI.

## Tasks
- [x] In `scripts/release-runner.mjs` and `tests/cli.test.mjs`, keep checks for other environments visibly unselected; block when a required gate in the selected environment is skipped and verify the CLI exit code.
- [x] Add `scripts/section-evidence.mjs`; persist verification summary, named passing check results, git revision, worktree fingerprint, skill-lock hash, and timestamp in `scripts/section-plan.mjs`; capture them in `scripts/section.mjs` and make `scripts/doctor.mjs` reject stale or failed evidence. Preserve old table parsing and require fresh evidence for legacy rows.
- [x] In `scripts/release-runner.mjs` and `tests/cli.test.mjs`, validate npm, pnpm, Yarn, and Bun workspace script selectors (including globs and nested packages) without claiming support for unknown selectors. Extend `.github/workflows/quality.yml` across supported operating systems and maintained Node LTS lines; update `package.json` engine floor to the oldest maintained LTS supported by the matrix.
- [x] Add `doctor --strict` in `scripts/doctor.mjs`, document exit codes and usage in `README.md`/`INSTALL_FOR_AGENTS.md`, and cover ready, warning, and error outcomes in `tests/cli.test.mjs`.
- [x] Fix the command-hub argument hint and release skill step numbering; document evidence freshness and environment behavior in `AGENTS.md`, `skills/shared/combo-skills/SKILL.md`, and `skills/shared/shared-release-readiness/SKILL.md`.
- [x] Run tests, validate, strict audit, inspect the complete diff, then update this plan.
