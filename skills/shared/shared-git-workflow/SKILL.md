---
name: shared-git-workflow
description: Clean Git branching, atomic conventional commits, pre-PR history tidying, and safe conflict resolution. Use when committing sections, creating PRs, or resolving merge conflicts. Not for initial project setup.
platform: shared
sections: [workflow, git, release]
tags: [git, commits, conventional-commits, pr]
requires: []
---

# Git Workflow & Conventional Commits

Ported from `affaan-m/ECC` (`git-workflow` & `conventional-commit-review`). Keep repository history atomic, reviewable, and aligned with the section loop.

## When to use
- Committing completed sections with conventional messages (`AGENTS.md` LOG step)
- Preparing a branch for PR review or resolving merge conflicts

## When NOT to use
- Rewriting/force-pushing shared `main` history or bypassing branch protections

## Steps
1. **Branch cleanly from `main`**: Use short-lived branches (`feat/<scope>`, `fix/<scope>`, `chore/<scope>`)—one logical feature or fix per branch.
2. **Never commit everything at once**: Do not lump multiple features, fixes, or unrelated files into one giant `git add -A` / `git add .` commit. Split changes into **sequential, atomic commits**—one logical concern or section per commit—staging only the exact files for that commit (`git add <file1> <file2>` or `git add -p`).
3. **Follow Conventional Commits**: Format as `<type>(<scope>): <imperative summary>` (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `ci`), keeping the subject <= 72 chars and explaining *why* in the body if non-obvious.
4. **Run pre-commit audit**: Run `node .agent/.skills-source/scripts/audit.mjs --staged --target .` before committing.
5. **Resolve conflicts carefully**: Inspect both sides (`ours` vs `theirs`), preserve intent from both, and re-run tests/build after resolving.

## Code / commands
```bash
git status
git diff --staged --stat
node .agent/.skills-source/scripts/audit.mjs --staged --target .
git commit -m "feat(auth): add HttpOnly session cookie rotation"
```

## Pitfalls
- Mixing unrelated refactors and feature work into one giant commit.
- Force-pushing (`--force` without `--force-with-lease`) or rewriting shared branch history.
- Committing `.env`, `node_modules`, or debug logs.

## Checklist
- [ ] Diff scoped strictly to the current section/task
- [ ] Conventional commit message (`type(scope): summary`) used
- [ ] `audit.mjs --staged` and tests pass before committing
