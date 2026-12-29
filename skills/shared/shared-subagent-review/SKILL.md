---
name: shared-subagent-review
description: Run fresh-context isolated reviews (code, security, architecture, database) using scoped reviewer prompts to eliminate single-context blind spots. Use after implementing a section or before merging. Not for trivial 1-line edits.
platform: shared
sections: [review, architecture, quality]
tags: [subagent, review, isolation, quality]
requires: []
---

# Subagent Review (Context Isolation)

Ported from `affaan-m/ECC` (`code-reviewer`, `security-reviewer`, `architect`, `database-reviewer`). Mitigates single-context drift by delegating post-build review to a fresh, read-only subagent.

## When to use
- After completing a section or multi-file feature before marking it done
- When the implementation context is large and prone to confirmation bias
- Before merging security-sensitive, auth, or database schema changes

## When NOT to use
- Trivial typo or 1-line CSS/copy fixes
- When the host harness has no subagent capability (run `shared-verification-loop` manually instead)

## Steps
1. **Pick the reviewer lens** matching the section's risk:
   - **Code Reviewer**: Bugs, edge cases, error handling, dead code, test coverage.
   - **Security Reviewer**: OWASP Top 10, authz gaps, secret leaks, input validation.
   - **Architect**: Module boundaries, coupling, unnecessary abstractions, N+1/scaling risks.
   - **Database Reviewer**: Indexes, migrations, transactions, lock/concurrency safety.
   - **Silent Failure Hunter**: Swallowed `catch` blocks, ignored promise rejections, silent fallbacks masking outages.
   - **PR Test Analyzer**: Verifies changed branches, edge cases, and error paths have real assertions (not just happy-path coverage).
   - **Spec Reviewer (Pre-Build / Goldfish)**: Audits a draft spec, `DESIGN.md`, or implementation plan *before coding begins* with zero memory of the brainstorming chat—catching unstated assumptions, ambiguous requirements, missing error/empty states, and scope gaps.
2. **Launch in a fresh read-only context**: Pass only the diff (`git diff` / changed file paths) and the lens prompt below. Do not pass your entire chat history.
3. **Enforce the Pre-Report Gate**: Instruct the reviewer to report only findings with >80% confidence, citing exact `file:line`, concrete failure scenario, and why existing guards don't catch it. Zero findings (`APPROVE`) is a valid result.
4. **Resolve & re-verify**: Fix any CRITICAL or HIGH findings, then re-run tests/verification.

## Code / commands
Use this prompt template when invoking a subagent (e.g. `research` or `self` with read-only instructions):
```text
Role: Fresh-context <Code|Security|Architect|Database> Reviewer.
Scope: Inspect ONLY the changed files / git diff for section "<name>".
Rules:
- Read surrounding callers/types before flagging.
- Report ONLY findings with >80% confidence.
- Every finding MUST cite file:line, concrete failure mode (input -> state -> bad outcome), and severity (CRITICAL/HIGH/MEDIUM).
- If no real issues exist, output: VERDICT: APPROVE (0 findings).
```

Pre-build spec review template (zero-memory "Goldfish" pass):
```text
Role: Fresh-context Spec Reviewer (zero memory of prior brainstorming).
Scope: Inspect ONLY the draft spec / DESIGN.md / plan for section "<name>".
Rules:
- Flag unstated assumptions, ambiguous requirements, contradictions, and missing error/empty/loading states.
- Identify any acceptance criterion that cannot be objectively verified.
- Report concrete gaps only (cite section/line). If ready to build, output: VERDICT: READY.
```

## Pitfalls
- Reviewing your own code in the same bloated context where you wrote it.
- Letting a reviewer invent stylistic nits instead of concrete failure modes.
- Fixing review findings without re-running the test suite.

## Checklist
- [ ] Review run in a fresh subagent context (or isolated pass) scoped to changed files
- [ ] All CRITICAL and HIGH findings resolved with evidence
- [ ] Tests and `shared-verification-loop` re-run after fixes
