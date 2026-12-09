# MotionSites Web Builder Skill Implementation Plan

> Adapted from Superpowers writing-plans. Follow the repository's platform firewall and web UI role allocation.

**Goal:** Add MotionSites' cinematic web-building workflow as a properly scoped web designer skill.

**Architecture:** Adapt the upstream workflow into a local `web-*` skill, attribute the MIT-licensed instructions, and keep its copyrighted sample prompts and media out of this repository. Register it as a designer role that pairs with separate animator and UI-library skills.

**Tech Stack:** Markdown skill, `SKILLS.md` registry, generated `registry.json`, Node validation scripts.

**Spec:** User asks to add `https://github.com/Motionsites-AI/claude-skill` appropriately.

## Global Constraints
- Keep the skill within the web platform and the section-scoped skill limits.
- Do not bundle upstream examples or media, which are separately copyrighted.
- Preserve the required web UI designer/animator/library role split.
- Adapt designs to project tokens, accessibility, reduced motion, and repository conventions.

## Review Focus
- Skill description and scope differentiate it from generic layout, motion, and library research.
- Registry metadata and generated index agree.
- Attribution and upstream asset restrictions are clear.

## Tasks

### Task 1: Add the skill
- [x] Create `skills/web/web-motionsites-builder/SKILL.md` with the focused designer workflow and upstream attribution.
- [x] Add a registry row and choose it as an optional specialized designer in the web UI allocation guidance.

### Task 2: Verify
- [x] Run validation, audit, and diff review.
