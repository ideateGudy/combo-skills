---
name: shared-adr
description: Record architectural decisions as numbered markdown ADRs in docs/adr/ with context, alternatives, and consequences. Use when choosing stacks, databases, or major patterns. Not for trivial implementation details.
platform: shared
sections: [architecture, planning, docs]
tags: [adr, architecture, decisions, documentation]
requires: []
---

# Architecture Decision Records (ADRs)

Ported from `affaan-m/ECC` (`architecture-decision-records`). Preserve *why* key technical choices were made so future sessions and teammates don't re-litigate or accidentally undo them.

## When to use
- Choosing between frameworks, databases, state libraries, auth providers, or deployment topologies
- When the user says "record this decision" / "ADR this" or asks why a codebase is shaped a certain way

## When NOT to use
- Routine variable naming, formatting, or single-function implementation details

## Steps
1. **Check existing ADRs**: List `docs/adr/` (if it exists) to see prior decisions and find the next sequential number (`0001`, `0002`, ...).
2. **Create `docs/adr/NNNN-<kebab-title>.md`**: Keep it concise (1 page max) with:
   - **Status** (`proposed` | `accepted` | `deprecated` | `superseded by ADR-NNNN`) and **Date**
   - **Context**: The forces, constraints, and problem at hand
   - **Decision**: Clear 1-3 sentence statement of what was chosen
   - **Alternatives Considered**: Pros, cons, and why each was rejected
   - **Consequences**: Positive outcomes and accepted trade-offs
3. **Update `docs/adr/README.md` index** (if present) and mark old ADRs `superseded` rather than deleting them.

## Code / commands
```markdown
# ADR-0001: Use PostgreSQL with Prisma for Primary Persistence

**Date**: 2026-12-03
**Status**: accepted

## Context
Need ACID transactions for billing and relational queries across users/orders.

## Decision
Use PostgreSQL 16 with Prisma migrations.

## Alternatives Considered
- **MongoDB**: Flexible schema, rejected because multi-document billing transactions add complexity.

## Consequences
- **Positive**: Strong relational integrity and mature migration tooling.
- **Trade-off**: Schema changes require forward-only migrations (`backend-database-migrations`).
```

## Pitfalls
- Writing multi-page essays that nobody reads instead of a crisp 1-page decision record.
- Deleting or silently editing an accepted ADR instead of creating a superseding ADR.

## Checklist
- [ ] Sequential `docs/adr/NNNN-<title>.md` created with Context, Decision, Alternatives, Consequences
- [ ] Superseded ADRs updated with `superseded by ADR-NNNN` link
