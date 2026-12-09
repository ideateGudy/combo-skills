# Section-Aware Skill Pruning Implementation Plan

> Prepared with the repo's Superpowers writing-plans workflow before implementation.

**Goal:** Keep installed skills available across sections while pruning superseded skills when a section is replaced.

**Architecture:** Use section assignments in `ACTIVE_SKILLS.md` to determine which skills may be pruned. Keep shared core/planning skills and skills referenced by other sections. Update tests to cover cross-section retention and same-section replacement.

## Tasks
- [x] Implement section-aware pruning and keep `--keep` behavior.
- [x] Add installer regression tests for section switching and same-section replacement.
- [x] Run tests, validation, audit, and diff review.
