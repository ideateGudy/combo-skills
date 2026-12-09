# Release, Plan, and Install Integrity Improvements

> Prepared with Superpowers planning before implementation.

**Goal:** Make configured release checks executable, require a recorded section plan before installing skills, detect installed skill drift, keep tests offline with a controlled update-failure test, and exercise complete lifecycle behavior across all supported agents.

**Naming:** Plan filenames use descriptive names without date prefixes, per repository convention.

## Tasks
- [x] Add a safe release runner that validates profiles and package scripts, runs argv commands without a shell, and emits/stores a sanitized evidence report.
- [x] Add a section planning command and installer plan gate; keep the plan block distinct from installed skill rows and document the new sequence.
- [x] Generate a per-agent skill lock with SHA-256 hashes; have doctor report missing, changed, and untracked installed skill contents.
- [x] Extract catalog update decision logic for deterministic update-failure tests; make standard installer tests use `--no-update`.
- [x] Test baseline, plan, skill install, doctor, and uninstall for every supported harness.
- [x] Run tests (15 passing), validation (80 skills), strict audit (137 files, zero findings), and diff review.
- [x] Remove date prefixes from all plan filenames and update the writing-plans skill convention.
