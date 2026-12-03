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
1. **Phase 1 — Build**: Run the production build (`npm run build` / `pnpm build`). Stop and fix if broken.
2. **Phase 2 — Typecheck**: Run `npx tsc --noEmit` (or `dart analyze`). Zero type errors allowed.
3. **Phase 3 — Lint**: Run the project linter (`npm run lint` / `eslint`). Resolve errors and new warnings.
4. **Phase 4 — Test suite**: Run the full relevant test suite and confirm 0 failures and no skipped assertions.
5. **Phase 5 — Security & hygiene scan**: Run `node .agent/.skills-source/scripts/audit.mjs --target .` to catch leaked secrets, Trojan Source characters, or leftover `console.log`/`debugger` statements.
6. **Phase 6 — Diff audit**: Inspect `git status` and `git diff --stat` to confirm no unintended files, `.env` edits, or dead code slipped in.

## Code / commands
```bash
npm run build
npx tsc --noEmit
npm run lint
npm test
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
