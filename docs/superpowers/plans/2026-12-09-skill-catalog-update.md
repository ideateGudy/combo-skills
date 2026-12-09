# Skill Catalog Update Implementation Plan

> Adapted from Superpowers writing-plans. Follow the repository's platform firewall, skill limits, and user instructions.

**Goal:** Keep the catalog focused, use Superpowers for planning, and add vetted skills from Agentic Awesome Skills under the correct platform.

**Architecture:** Keep first-party skills in the existing platform directories and registry. Import only candidates that fill a real gap, preserve source attribution, and avoid importing the full 3,000+ item catalog.

**Tech Stack:** Markdown skills, SKILLS.md registry, generated registry.json, Node validation scripts.

**Spec:** User requests to remove irrelevant/stale skills, add Agentic Awesome Skills by platform, and always plan with Superpowers.

## Global Constraints
- Preserve the existing platform firewall and the web UI 3–5 role allocation.
- Do not import stale, duplicate, or unsupported skill guidance.
- Keep planning requirements proportional to task size and respect clear user authorization.
- Attribute imported material and recheck upstream details when the skill runs.

## Review Focus
- No stale reference to the retired pre-project planning skill remains.
- AAS skill is in the correct platform folder and retains its upstream attribution.
- Superpowers brainstorming precedes nontrivial changes and writing-plans handles multi-step work.
- Registry metadata, frontmatter, and generated index agree.

## Tasks

### Task 1: Trim stale overlap
- [x] Remove component-library selection from the motion skill; keep its animation role.
- [x] Update planning-count references to honor the web UI role mix.
- [x] Retire the duplicate pre-project planner after migrating its useful routing into Superpowers.

### Task 2: Add planning workflow
- [x] Add shared brainstorming and writing-plans skills adapted from Superpowers.
- [x] Route AGENTS.md and the combo-skills workflow through these skills.
- [x] Update dependencies and remove stale references.

### Task 3: Add vetted platform skill
- [x] Add the AAS Jetpack Compose specialist under the mobile platform with attribution and current-version guardrails.
- [x] Add its skill to SKILLS.md and regenerate registry.json.

### Task 4: Verify catalog
- [x] Run catalog validation, audit, stale-reference scan, and diff review. The test suite was not run because testing was not requested.
