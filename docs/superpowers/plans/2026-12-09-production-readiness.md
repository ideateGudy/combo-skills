# Production Readiness Implementation Plan

> Prepared with the repo's Superpowers writing-plans workflow before implementation.

**Goal:** Make installation, planning, command routing, and verification consistent for new and existing target projects across web, mobile, desktop, and backend.

**Architecture:** Install the planning skills as part of the baseline so agents have them before feature work; align the operating contract, hub, onboarding guide, and README; add regression coverage for baseline planning availability and validate/audit the catalog.

**Constraints:** Preserve existing target files unless an explicit force/upgrade path applies. Keep the 5-skill section limit and UI role split. Avoid promising production quality without project-specific build, tests, and release evidence.

## Tasks

### 1. Make planning available before work
- [x] Install and record Superpowers brainstorming and writing-plans in baseline setup.
- [x] Update fresh/existing project onboarding and baseline documentation.
- [x] Add regression coverage for clean baseline installation and planner availability.

### 2. Align routing and readiness docs
- [x] Make AGENTS command routing match the combo-skills command hub, with planning before all mutating work.
- [x] Correct README skill counts and describe production-readiness limits accurately.
- [x] Ensure doctor reports when required baseline planning skills are missing.

### 3. Verify
- [x] Run tests, validation, audit, and a diff review.
