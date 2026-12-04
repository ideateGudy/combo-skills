# INSTALL_FOR_AGENTS.md

You were given the URL of this repository. Do exactly this, in order. Do not read every skill.

## 1. Clone into the user's project (keep it for later installs)

```bash
git clone --depth 1 <THIS_REPO_URL> .agent/.skills-source
```

If `.agent/.skills-source` already exists, always run `git -C .agent/.skills-source pull` first so you install the latest version of every skill.

## 2. Pre-build discovery interview (fresh projects — never skip ahead)

On a fresh project (or when `DESIGN.md` has unfilled placeholders), run a `/grill-me`-style discovery interview (`shared-preproject-planning`) **before** writing `DESIGN.md`, `.agent/ACTIVE_SKILLS.md`, or any code. In **Antigravity**, use the `ask_question` tool **one question at a time** with `(Recommended)` on the first option (tailored to what the user already described):
- **Product & Identity**: Project/company name, tagline, target audience/region, core goal/conversion action, compliance/locale rules.
- **Tech, Pages & Features**: Platform (`web` | `mobile` | `desktop` | `backend`), stack, pages/routes/sections, data/auth needs.
- **Brand & Look** *(UI projects)*: Mood, inspiration/reference (analysis only), **2–3 tailored brand color palettes** for light/dark mode, typography, logo concept.
- **Confirm Gate**: Present a **one-screen summary** + section list and ask *"Confirm, or tell me what to change"* before installing section skills.

## 3. Install the baseline (rules only, zero skills yet)

```bash
node .agent/.skills-source/scripts/install.mjs --platform <platform> --baseline --hooks --target .
```

This copies `AGENTS.md`, `GEMINI.md`, `DESIGN.md`, `SKILLS.md`, `.agent/rules/`, `.agent/hooks/hooks.json`, and the `.git/hooks/pre-commit` audit hook into the project. It never overwrites an existing `DESIGN.md`. (Pass `--agent claude|cursor|codex` for other harnesses.)

## 4. Read, in this order

`AGENTS.md` -> `DESIGN.md` -> `SKILLS.md` -> `.agent/rules/*.md`

## 5. Plan sections, then select skills

Follow the protocol in `SKILLS.md` section "Selection protocol". Write the plan to
`.agent/ACTIVE_SKILLS.md` BEFORE installing anything, then install per section:

```bash
node .agent/.skills-source/scripts/install.mjs --platform <platform> --skills <a,b> --section "<section>" --target .
```

## 6. Build (or improve an existing project)

- **New project**: build one section at a time using only the skills installed for that section.
- **Existing project**: run `/analyse [full project | <section>]` or `/audit [full project | <section>]` (`shared-project-audit`) first to map the codebase and log a fix plan in `.agent/ACTIVE_SKILLS.md`, then use `/design [full project | <section>]` (`shared-redesign-and-refactor`) and section skills to upgrade one section at a time (or across every section sequentially with `full project`).

Run the quality gates (`.agent/rules/02-quality-gates.md`), `node .agent/.skills-source/scripts/audit.mjs --target .`, and `node .agent/.skills-source/scripts/doctor.mjs --target .` before moving on.

Never install the whole library. Never use skills from another platform.
