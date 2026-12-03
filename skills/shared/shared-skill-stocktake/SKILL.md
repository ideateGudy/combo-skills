---
name: shared-skill-stocktake
description: Audit installed and authored skills for overlap, bloat (>400 lines), stale references, and quality checklist compliance. Use periodically or after adding/porting skills. Not for normal app feature code.
platform: shared
sections: [workflow, audit, maintenance]
tags: [skills, audit, hygiene, maintenance]
requires: []
---

# Skill Stocktake & Hygiene Audit

Ported from `affaan-m/ECC` (`skill-stocktake`). Keep `.agent/skills/` and `skills/` lean, non-overlapping, and compliant with `SKILLS.md`.

## When to use
- After porting or authoring new skills
- When `.agent/ACTIVE_SKILLS.md` accumulates unused skills or context feels bloated
- Periodically reviewing a project's installed skill inventory

## When NOT to use
- Implementing normal product features

## Steps
1. **Run automated validation & security scan**:
   - In `combo-skills` repo: `node scripts/validate.mjs` and `node scripts/audit.mjs --target .`.
   - In a consumer project: `node .agent/.skills-source/scripts/doctor.mjs --target .`.
2. **Check for overlap & bloat**: Flag any `SKILL.md` over 400 lines, missing a `Checklist`, or duplicating another installed skill's scope.
3. **Prune unused skills**: Remove skills from finished or abandoned sections using `install.mjs --remove <name> --target .`.
4. **Classify each skill**: Mark as `Keep`, `Trim/Merge`, or `Remove`, and apply fixes.

## Code / commands
```bash
node scripts/validate.mjs
node scripts/audit.mjs --target .
node .agent/.skills-source/scripts/doctor.mjs --target .
```

## Pitfalls
- Leaving 15+ skills installed across finished sections instead of pruning with `--remove`.
- Skipping `audit.mjs` on newly ported/third-party `SKILL.md` files.

## Checklist
- [ ] `validate.mjs` / `doctor.mjs` and `audit.mjs` pass with 0 errors
- [ ] All `SKILL.md` files <= 400 lines with a verifiable `Checklist`
- [ ] Unused or overlapping skills pruned via `install.mjs --remove`
