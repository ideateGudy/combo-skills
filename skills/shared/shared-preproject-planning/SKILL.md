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
2. **Run the `/grill-me` Discovery Interview (fresh projects — never skip ahead)**:
   In **Antigravity**, use the `ask_question` tool **one question at a time** with `(Recommended)` on the first option (in other harnesses, ask in rounds of 4–5 questions). Never re-ask what the user already told you. Cover:
   - **Product & Identity**: Project/company name, tagline, one-line description & target audience/region, core goal/conversion action, and compliance/locale rules.
   - **Tech, Pages & Features**: Platform (`web` | `mobile` | `desktop` | `backend`) & stack (for Chrome Extensions, recommend **WXT + TypeScript + Tailwind** as `(Recommended)`), pages/routes/sections (nav, hero, dashboard widgets, tables, catalogue, forms), and data/auth/backend needs.
   - **Brand & Look** *(UI projects)*: Mood in 3–5 words, inspiration/reference (analysis only, never copy), **2–3 tailored brand color palettes** for light/dark mode, typography pairing, and logo concept.
   - **Summary & Confirm Gate**: Present a **one-screen summary** of every decision and the proposed section list, and ask: *"Confirm, or tell me what to change."* Only after confirmation, fill `DESIGN.md` and `.agent/ACTIVE_SKILLS.md`.
3. **Inspect before planning (existing repos)**: read `package.json` / `pubspec.yaml`, entrypoints, and module boundaries; build a quick dependency/knowledge map before proposing edits.
4. **Pick one specialist lens per section**:
   - *Frontend/UI*: `DESIGN.md` + `web-tailwindcss` / `web-motion-ui-craft` / `mobile-60fps-ui`
   - *Backend/Data*: `backend-nestjs` / `backend-express` + `backend-postgresql` / `backend-mongodb`
   - *Security/Audit*: `shared-project-audit` + `shared-skill-security`
   - Never mix unrelated lenses. Use the required 3–5 designer/animator/UI-library mix for web UI design sections; use 1–2 skills per other section where possible.
5. **Write `.agent/ACTIVE_SKILLS.md` first**: list every section, each skill's role, and a one-line reason before installing anything; use the 3–5 role mix for web UI design sections.
6. **Evidence-backed "done"**: never claim a section is complete without observed `typecheck`, `lint`, `test`, and `build` output.

## Checklist
- [ ] `.agent/.skills-source` pulled to latest before installing skills
- [ ] Fresh project: 3-round discovery interview completed and 1-screen summary confirmed
- [ ] `DESIGN.md` Brief and `docs/decisions.md` (if applicable) filled before coding
- [ ] Sections and the correct skill count/roles per section logged in `.agent/ACTIVE_SKILLS.md`
- [ ] Zero unrelated skills loaded into the active section
