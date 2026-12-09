# Release Safety and Section Evidence

> Prepared with Superpowers planning before implementation.

**Goal:** Make release runs safe by default, trace reports to their exact source and profile, support required manual evidence, track sections through verification, and validate package scripts in monorepos.

## Tasks
- [x] Add typed release checks and environment selection; keep deployment and rollback commands out of default local runs, with explicit opt-in and dry-run coverage.
- [x] Add commit/dirty state, profile and skill-lock hashes, and start/end timestamps to sanitized release reports.
- [x] Support command and manual-evidence check modes; require recorded evidence for required manual gates and include evidence references in reports.
- [x] Add plan/build/verify/done section states, CLI transitions, and doctor checks that reject unverified completion.
- [x] Resolve package scripts from root and declared workspace manifests; test missing scripts and nested workspaces.
- [x] Document the new controls, run tests, validation, strict audit, and diff review; update this plan.
