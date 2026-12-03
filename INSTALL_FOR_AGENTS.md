# INSTALL_FOR_AGENTS.md

You were given the URL of this repository. Do exactly this, in order. Do not read every skill.

## 1. Clone into the user's project (keep it for later installs)

```bash
git clone --depth 1 <THIS_REPO_URL> .agent/.skills-source
```

If `.agent/.skills-source` already exists, always run `git -C .agent/.skills-source pull` first so you install the latest version of every skill.

## 2. Pre-build discovery interview (fresh projects — never skip ahead)

On a fresh project (or when `DESIGN.md` has unfilled placeholders), run a **3-round discovery interview** (`shared-preproject-planning`) in rounds of **4–5 questions**—waiting for answers after each round, offering 2–4 tailored suggestions (palettes, fonts, layouts), and never re-asking what the user already told you:
- **Round 1 — Product & Identity**: Project/company name, tagline (or suggest), one-line description, target audience/region, core goal/conversion action, compliance/locale rules.
- **Round 2 — Tech, Pages & Features**: Platform (`web` | `mobile` | `desktop` | `backend`), stack, pages/routes/sections (nav, hero, dashboard, tables, catalogue, forms), and data/auth needs.
- **Round 3 — Brand & Look** *(UI projects)*: Mood (3–5 words), inspiration/reference (analysis only), brand colors for light/dark mode (propose 2–3 palettes tailored to Round 1), typography, logo concept.
- **Confirm Gate**: Present a **one-screen summary** + section list and ask *"Confirm, or tell me what to change"* before filling `DESIGN.md` and `.agent/ACTIVE_SKILLS.md`.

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
