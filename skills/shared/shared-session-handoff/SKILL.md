---
name: shared-session-handoff
description: Persist structured cross-session memory and handoffs in .agent/HANDOFF.md and extract recurring patterns. Use when pausing work, switching harnesses, or starting a follow-up session. Not for secret storage.
platform: shared
sections: [workflow, memory, handoff]
tags: [memory, handoff, continuity, learning]
requires: []
---

# Session Handoff & Pattern Capture

Ported from `affaan-m/ECC` (`unified-memory` & `continuous-learning`). Provides lightweight, Markdown-based cross-session continuity without requiring an external memory daemon.

## When to use
- Ending a session mid-feature or before context compaction
- Handing off work between different coding harnesses (Antigravity, Claude Code, Cursor, Codex)
- Capturing a non-obvious fix or project convention discovered during debugging

## When NOT to use
- Storing secrets, tokens, or credentials (never write secrets to Markdown)
- Replacing `.agent/ACTIVE_SKILLS.md` (which tracks section skill plans)

## Steps
1. **Recall first on resume**: Read `.agent/HANDOFF.md` and `.agent/LESSONS.md` (if present) plus `.agent/ACTIVE_SKILLS.md` before exploring. Treat recalled notes as context to verify against current files and `git status` — never as blind truth.
2. **Write structured handoff on pause**: Update `.agent/HANDOFF.md` with:
   - **Goal & current section**
   - **Verified state** (exact tests/commands run and their results)
   - **Files changed** and **key decisions made**
   - **Blockers / open questions**
   - **Exact next action**
3. **Capture reusable error fixes**: Whenever a non-obvious bug or pitfall is resolved, record it with `node .agent/.skills-source/scripts/learn.mjs --error "<what broke>" --fix "<what fixed it>" [--skill <name>] --target .` so it is saved in `.agent/LESSONS.md` and promoted into the active skill's `## Pitfalls`.

## Code / commands
Template for `.agent/HANDOFF.md`:
```markdown
# Session Handoff
Updated: YYYY-MM-DD HH:MM

## Current Section & Goal
- Section: <name> — <one-line goal>

## Verified State
- `npm test`: PASS / FAIL (note exact scope)
- `git status`: <branch, clean/dirty summary>

## Decisions & Changed Files
- `path/to/file.ts` — <what changed and why>

## Next Action
1. <Concrete first step for next session>

## Learned Patterns
- <Non-obvious pitfall or convention to remember>
```

## Pitfalls
- Writing vague handoffs ("almost done, continue working") without naming the exact next file and verification state.
- Trusting an old handoff without checking `git diff` / running tests.

## Checklist
- [ ] `.agent/HANDOFF.md` updated with verified state, changed files, and concrete next action
- [ ] Zero secrets or credentials written to handoff file
- [ ] Existing `.agent/HANDOFF.md` verified against `git status` when resuming
