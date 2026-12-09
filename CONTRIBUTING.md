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
The test files run concurrently and must keep writable fixtures inside unique temporary directories.
`npm run validate` and `npm run audit -- --strict` remain separate quality gates so registry generation
and whole-repository scanning do not race with feature tests.

The package-manager matrix in `.github/workflows/quality.yml` uses exact versions for npm, pnpm, Yarn Classic,
and Bun. Update the matrix version and its expected version smoke check together; keep updates deliberate and
verify the release pages and compatibility with the Node version used by that job.

## Commit Style
Use Conventional Commits:
- `feat(skills): ...`
- `feat(cli): ...`
- `fix(...): ...`
- `docs: ...`
