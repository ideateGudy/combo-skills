---
name: shared-verification-loop
description: Run a six-phase verification gate (build, typecheck, lint, tests, security/log audit, git diff review) before claiming done. Use after completing any section or before committing. Not for mid-edit checks.
platform: shared
sections: [verification, ci, release]
tags: [verification, quality-gates, audit, diff]
requires: []
---

# Verification Loop

Ported from `affaan-m/ECC` (`verification-loop`). Replace "looks good" assumptions with a repeatable 6-phase evidence gate.

## When to use
- Completing any section in `.agent/ACTIVE_SKILLS.md`
- Preparing a commit, PR, or release
- After a multi-file refactor or bugfix

## When NOT to use
- Rapid mid-edit iteration (run targeted single-file checks instead)

## Steps
1. **Phase 1 — Discover commands**: Inspect project manifests, CI workflows, and documented developer commands. Use existing scripts and the repository's package manager; never assume npm, TypeScript, or a particular build target.
2. **Phase 2 — Build**: Run the production build or packaging command for the detected stack (for example, configured JS package scripts, `flutter build`, `cargo build`, or documented Python build tooling). Stop and fix if broken.
3. **Phase 3 — Static checks**: Run only checks configured for the project, such as TypeScript, Dart, Rust, Python type checks, or linters. Report checks that do not exist rather than inventing commands.
4. **Phase 4 — Test suite**: Run the relevant configured tests and confirm failures and skipped tests are reported accurately.
5. **Phase 5 — Security & hygiene scan**: Run the installed catalog audit when present; also run project-specific dependency/security checks if configured.
6. **Phase 6 — Diff audit**: Inspect `git status` and `git diff --stat` to confirm no unintended files, `.env` edits, or dead code slipped in.
7. **Production claim gate**: Say a change is production-ready only when applicable build, test, static/security, accessibility, deployment or packaging, and rollback checks have observed evidence. Report skipped or unavailable checks as gaps; tests passing alone do not establish release readiness.

## Command examples (confirm against project configuration before use)
```bash
flutter build <target>
cargo build --release
python -m pytest
node .agent/.skills-source/scripts/audit.mjs --target .
git diff --stat
```

## Pitfalls
- Claiming "tests pass" based on an earlier run before the final edit.
- Ignoring warnings from `tsc` or `audit.mjs` when shipping a section.
- Leaving untracked scratch files or `.env` changes in the working tree.

## Checklist
- [ ] Build passes with exit code 0
- [ ] Typecheck passes with 0 errors
- [ ] Lint passes with 0 errors
- [ ] Test suite passes after final edit
- [ ] `audit.mjs` reports 0 errors and no leftover debug logs in changed files
- [ ] `git diff --stat` reviewed and scoped to the current section
- [ ] Production readiness claims cite observed, applicable evidence and disclose remaining release gaps
