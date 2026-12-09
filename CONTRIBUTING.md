# Contributing to combo-skills

Thank you for contributing to `combo-skills`!

## Adding or Porting a Skill
1. Copy `templates/SKILL.template.md` to `skills/<platform>/<platform>-<kebab-name>/SKILL.md` (or `skills/shared/shared-<kebab-name>/SKILL.md`).
2. Keep `description` under 300 characters (written as a trigger + anti-trigger).
3. Keep `SKILL.md` under 400 lines and end with a verifiable `## Checklist` section.
4. Add a row for the skill in `SKILLS.md`.

## Quality Gates (Required Before PR)
Run all three checks locally with zero errors and zero warnings:

```bash
node scripts/validate.mjs
node scripts/audit.mjs --target . --strict
npm test
```

Tests are grouped by feature in `tests/*.test.mjs`; keep shared process helpers in `tests/helpers.mjs`.
The test runner executes files serially because validation updates the generated registry while the audit
checks the repository tree.

## Commit Style
Use Conventional Commits:
- `feat(skills): ...`
- `feat(cli): ...`
- `fix(...): ...`
- `docs: ...`
