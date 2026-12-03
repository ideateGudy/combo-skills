---
name: shared-preproject-planning
description: Pre-project architecture, specialist-lens selection, and evidence-backed workflow distilled from wshobson/agents, Understand-Anything, and Gravitas. Use before starting a project or decomposing a large codebase. Not for trivial 1-file edits.
platform: shared
sections: [planning, architecture, workflow, onboarding]
tags: [planning, agents, workflows, architecture, wshobson, gravitas]
requires: []
---

# Pre-Project Planning & Specialist Workflows

Distilled from [wshobson/agents](https://github.com/wshobson/agents) (Domain Skills, Specialist Agents, Workflows), [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything), and [Gravitas](https://github.com/udaysharmadev/Gravitas).

## When to use
- **Before starting a new project**: choosing the stack, decomposing sections, and assigning the right specialist lens.
- **Before modifying an unfamiliar codebase**: mapping architecture and dependencies before touching code.

## When NOT to use
- Small, well-scoped single-file bugfixes.

## Steps
1. **Always pull latest skills first**:
   `git -C .agent/.skills-source pull` before running `install.mjs` so every section uses the latest verified skill version.
2. **Run the 3-Round Discovery Interview (fresh projects — never skip ahead)**:
   Ask in rounds of at most **4–5 questions**, waiting for answers after each round. Offer 2–4 concrete suggestions where helpful (palettes, fonts, layouts). If the user says *"you decide"*, pick a strong default and state it. Never re-ask what they already told you.
   - **Round 1 — Product & Identity**: Project/company name, tagline (or "suggest one"), one-line description & target audience/region, core goal/conversion action, and any compliance/locale rules.
   - **Round 2 — Tech, Pages & Features**: Platform (`web` | `mobile` | `desktop` | `backend`) & stack (propose default), pages/routes/sections (e.g., nav, hero, dashboard widgets, tables, catalogue, forms), and data/auth/backend needs.
   - **Round 3 — Brand & Look** *(UI projects)*: Mood in 3–5 words, any inspiration/reference app or site (analysis only, never copy), brand colors for light/dark mode (**propose 2–3 tailored palettes based on Round 1**), typography pairing, and logo concept.
   - **Summary & Confirm Gate**: Present a **one-screen summary** of every decision and the proposed section list, and ask: *"Confirm, or tell me what to change."* Only after confirmation, fill `DESIGN.md` and `.agent/ACTIVE_SKILLS.md`.
3. **Inspect before planning (existing repos)**: read `package.json` / `pubspec.yaml`, entrypoints, and module boundaries; build a quick dependency/knowledge map before proposing edits.
4. **Pick one specialist lens per section**:
   - *Frontend/UI*: `DESIGN.md` + `web-tailwindcss` / `web-motion-ui-craft` / `mobile-60fps-ui`
   - *Backend/Data*: `backend-nestjs` / `backend-express` + `backend-postgresql` / `backend-mongodb`
   - *Security/Audit*: `shared-project-audit` + `shared-skill-security`
   - Never mix unrelated lenses or load more than 1–2 skills per section.
5. **Write `.agent/ACTIVE_SKILLS.md` first**: list every section, its 1–2 skills, and a one-line reason before installing anything.
6. **Evidence-backed "done"**: never claim a section is complete without observed `typecheck`, `lint`, `test`, and `build` output.

## Checklist
- [ ] `.agent/.skills-source` pulled to latest before installing skills
- [ ] Fresh project: 3-round discovery interview completed and 1-screen summary confirmed
- [ ] `DESIGN.md` Brief and `docs/decisions.md` (if applicable) filled before coding
- [ ] Sections and 1–2 skills per section logged in `.agent/ACTIVE_SKILLS.md`
- [ ] Zero unrelated skills loaded into the active section
