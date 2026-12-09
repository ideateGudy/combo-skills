# INSTALL_FOR_AGENTS.md

You were given the URL of this repository. Do exactly this, in order. Do not read every skill.

## 1. Clone into the user's project (keep it for later installs)

```bash
git clone --depth 1 <THIS_REPO_URL> .agent/.skills-source
```

If `.agent/.skills-source` already exists, always run `git -C .agent/.skills-source pull` first so you install the latest version of every skill.

## 2. Plan before implementation

Use `shared-superpowers-brainstorming` for every new objective. Read the project and prior context before asking questions; use the short path for clear, authorized requests, and ask only about missing information that would materially change the outcome. Do not add approval gates the user did not request. Use `shared-superpowers-writing-plans` for multi-step work and save plans under `docs/superpowers/plans/` unless the user specifies another location.

## 3. Install the baseline (rules, command hub, and planning skills)

```bash
node .agent/.skills-source/scripts/install.mjs --platform <platform> --baseline --hooks --target .
```

This installs the operating rules, command hub, Superpowers brainstorming and writing-plans skills, active-skill records, and optional hooks. It preserves an existing `DESIGN.md` and customized rule files; pass `--force` only when you intend to replace them with the catalog versions. Planning skills stay installed when section skills are pruned so they remain available before building. (Pass `--agent claude|cursor|codex` for other harnesses.)

## 4. Read, in this order

`AGENTS.md` -> `DESIGN.md` -> `SKILLS.md` -> `.agent/rules/*.md`

## 5. Plan sections, then select skills

Follow the protocol in `SKILLS.md` section "Selection protocol". Record each section plan in
`.agent/ACTIVE_SKILLS.md` BEFORE installing anything, then install per section:

```bash
node .agent/.skills-source/scripts/plan.mjs --platform <platform> --section "<section>" --skills <a,b> --reason "<why>" --path <relative-path> [--path <relative-path>...] --target .
node .agent/.skills-source/scripts/install.mjs --platform <platform> --skills <a,b> --section "<section>" --target .
```

## 6. Build (or improve an existing project)

- **New project**: build one section at a time using only the skills installed for that section.
- **Existing project**: run `/analyse [full project | <section>]` or `/audit [full project | <section>]` (`shared-project-audit`) first to map the codebase and log a fix plan in `.agent/ACTIVE_SKILLS.md`, then use `/design [full project | <section>]` (`shared-redesign-and-refactor`) and section skills to upgrade one section at a time (or across every section sequentially with `full project`).

For every web UI design section, select the designer/animator/UI-library roles together; role-tagged skill selections enforce this automatically, and `--ui-design` makes the requirement explicit. Baseline setup also installs `.agent/RELEASE_CHECKS.json`; tailor it from real project scripts and CI before release work. Preview checks with `release.mjs --dry-run`, then execute configured checks with `release.mjs`; results are saved to `.agent/RELEASE_REPORT.json`. `doctor.mjs --json` reports skill-lock drift.

After installing a section's skills, use `section.mjs --status building`, then `--status verifying`, and mark it `done` only with `--evidence` and one or more `--check <configured-id>` values. Configure those IDs as local command checks in `.agent/RELEASE_CHECKS.json`; completion runs each command and records its exit code, duration, and configuration fingerprint. Source changes since planning must be covered by the declared section scopes. Doctor verifies command fingerprints and scoped source evidence. Use `--path .` for a project-wide check. Run `doctor.mjs --strict` in CI to return 1 for errors and 2 for warnings. Release profiles support `command`, `deployment`, `rollback`, and `manual` check kinds. Required live gates skipped inside the selected environment block readiness; checks for other environments stay visibly unselected. Deployment and rollback checks also need `--include-deployments` or `--include-rollbacks`; required manual gates need `--evidence <check-id>=<reference>`. Release reports include commit/dirty state and profile/skill-lock hashes.

Run the quality gates (`.agent/rules/02-quality-gates.md`) using commands discovered from the target project's manifests and CI; do not assume a particular package manager or stack. Run the catalog audit and doctor when installed (`doctor.mjs --json` emits machine-readable workspace readiness). The installer pins the catalog revision and dirty state in `ACTIVE_SKILLS.md`; use `--no-update` to intentionally stay on the current local revision. Preview baseline overwrites with `--baseline --force --dry-run`.

Never install the whole library. Never use skills from another platform.
