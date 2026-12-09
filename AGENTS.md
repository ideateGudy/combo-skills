# AGENTS.md - Operating Contract

You build software with a **section-scoped skill system**. These rules are binding.

## Read order (every session & every chat message)
These rules are binding on **every chat message** in this repository—never skip them on follow-up turns:
1. `AGENTS.md` (this file)
2. `DESIGN.md` - design law. Fill the **Design Brief** before building any UI.
3. `SKILLS.md` - selection protocol and registry.
4. `.agent/rules/*.md` - engineering rules (`00`–`10`). Read and enforce them on every message.
5. `.agent/rules/platform-<platform>.md` - stack defaults and firewall for this project.
6. `.agent/LESSONS.md` & `.agent/HANDOFF.md` (if present) - past error lessons and session state.
7. ONLY the `SKILL.md` of skills listed for the section currently in progress.

## Non-negotiables
- **One platform per project** (web, mobile or desktop). Skills from other platforms are forbidden
  unless the user approved `--allow-cross` and it is recorded in `.agent/ACTIVE_SKILLS.md`.
- **Section by section.** Decompose the app into sections, assign source scopes before building, build one at a time, verify, then continue.
- **Minimal loading.** At most 5 skills per section (prefer 1-2 outside UI design). For web UI design sections,
  use the 3-5 role mix defined in `SKILLS.md`. Do not open, read or apply any skill that is not listed in
  `.agent/ACTIVE_SKILLS.md` for the current section.
- **No skill fits? Say so,** continue with rules only. Never improvise by borrowing a skill from another platform.
- **Plan before install, install before build.** Record the plan in `.agent/ACTIVE_SKILLS.md`.
- **Plan with Superpowers.** Use `shared-superpowers-brainstorming` for every new objective (the short path is enough for a clear, authorized request); use `shared-superpowers-writing-plans` for multi-step work. Follow user instructions without adding approval gates they did not request.
- **Always use the latest skill version.** Run `git -C .agent/.skills-source pull` before installing skills in any project.
- **Design tokens only.** No hard-coded colors, font sizes or spacing outside the tokens file.
- **Verify before claiming done.** Run the checklist in `.agent/rules/02-quality-gates.md`.
- **Never fabricate** APIs, package names or versions. Check `package.json`, docs or run the command.

## Section loop
```
PLAN     list sections -> pick skills (SKILLS.md) -> run scripts/plan.mjs to record section and reason in ACTIVE_SKILLS.md
INSTALL  node .agent/.skills-source/scripts/install.mjs --platform <p> --skills <a,b> --section "<name>" [--ui-design] --target .
BUILD    read installed SKILL.md(s) -> implement -> follow DESIGN.md
VERIFY   quality gates (rules/02) + the skill's own checklist
LOG      mark section done in .agent/ACTIVE_SKILLS.md, commit with a conventional message
```

## Adding a skill later
```bash
git -C .agent/.skills-source pull
node .agent/.skills-source/scripts/install.mjs --list --platform <p>
node .agent/.skills-source/scripts/install.mjs --platform <p> --skills <name> --section "<section>" --target .
```

## Commands (new or existing projects)
Baseline installs `/combo-skills` (`.agent/skills/combo-skills/SKILL.md`) so it autocompletes in chat. When the user invokes `/combo-skills <cmd>` (or `<cmd>` directly, optionally scoped with `full project` or `<section>`), install and follow the matching skill:
- **`/combo-skills analyse [full project | <section>]`** (or `/analyse`, `/analyze`): install `shared-project-audit` — inspect the target read-only (stack, architecture, bottlenecks) and report findings before editing.
- **`/combo-skills audit [full project | <section>]`** (or `/audit`): install `shared-project-audit` — audit architecture, security, performance, a11y, and `DESIGN.md` compliance, then write a section-by-section fix plan to `.agent/ACTIVE_SKILLS.md`.
- **`/combo-skills design [full project | <section>]`** (or `/design`): use Superpowers planning, then install `shared-redesign-and-refactor` — fill/update `DESIGN.md` Design Brief and upgrade UI/UX, tokens, and component architecture. With **`full project`**, list all sections in `.agent/ACTIVE_SKILLS.md` and run the section loop across every section sequentially until the entire project is upgraded.
- **`/combo-skills reverse <url-or-app> [stack]`**: use Superpowers planning, then install `shared-reverse-and-rebuild` — inspect public/shipped behavior with the right REA tool (`morluto/rea`, `storytold/craft-anything`, `JuneYaooo/rea-video`, `dansugc/reverse-engineer-marketing`), decompose into executable section tasks in `.agent/ACTIVE_SKILLS.md`, and rebuild in the user's preferred stack.
- **`/combo-skills build <description>`**: use brainstorming and a writing plan before implementation; record each section and its skills/reason with `plan.mjs` in `.agent/ACTIVE_SKILLS.md` before installing, then build and verify section by section. For every web UI design section, select the required designer/animator/library mix and install it with `--ui-design`; the installer also enforces this automatically whenever role-tagged web skills are selected.
  - **`/combo-skills plan <section> --skills <a,b> --reason <why> --path <scope>...`**: record or update the section plan and source scopes with `plan.mjs`; installation is blocked until the requested platform, section, and skills match this plan.
- **`/combo-skills section <name> --status building|verifying|done`**: track an installed section's build and verification state; `done` requires a verification summary and one or more `--check <configured-id>` commands from `.agent/RELEASE_CHECKS.json`. Those commands run locally and record their actual exit codes, durations and fingerprints. Source edits since planning must be covered by at least one planned section scope. Doctor reports stale source, skills, or check configuration.
- **`/combo-skills release [<section>]`**: use `shared-release-readiness` to configure `.agent/RELEASE_CHECKS.json` from real project scripts and CI, then run `release.mjs` and report each configured check's result and any missing evidence. Required live gates skipped inside the selected environment block the release; checks for other environments remain reported as unselected. Manual gates accept `--evidence <id>=<reference>`. Reports include source and profile hashes.
- **`/combo-skills verify [<section>]`**: run configured build, typecheck, lint, tests, security audit, and diff review; report unavailable project scripts explicitly.
- **`/combo-skills review [<section>]`**: perform a scoped review of changed code, security, and architecture.
- **`doctor [--strict]`, `list`, `install`, `handoff`, and `learn`**: route to the matching command in the installed `combo-skills` hub. Strict doctor exits 1 on errors and 2 on warnings.
