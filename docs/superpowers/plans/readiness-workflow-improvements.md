# Readiness Workflow Improvements

> Prepared with Superpowers planning before implementation.

**Goal:** Make design-role enforcement hard to omit, pin the exact catalog source in each target, preview baseline replacements safely, support project-configured release gates, and expose machine-readable workspace readiness.

## Tasks
- [x] Update build workflow instructions so web UI sections consistently require `--ui-design`; role-tagged web skills also enforce the mix automatically. Regression tests cover missing and valid role sets.
- [x] Record the full catalog commit plus working-tree/update state in the target's `ACTIVE_SKILLS.md`; test baseline and section installs.
- [x] Make forced baseline dry runs report create/overwrite/preserve actions without changing files; test customized files.
- [x] Add `.agent/RELEASE_CHECKS.json` template and `shared-release-readiness` skill; baseline installs the profile and the skill runs only configured commands after checking against project sources.
- [x] Add `doctor.mjs --json` with versioned structured checks and workspace readiness status; test parseability and readiness behavior.
- [x] Run validation (80 skills), CLI tests (13 passing), strict audit (130 files, zero findings), and diff checks.
