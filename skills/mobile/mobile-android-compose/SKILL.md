---
name: mobile-android-compose
description: Build or improve native Android UI with Jetpack Compose, including lifecycle-aware state, navigation, accessibility, and recomposition performance.
platform: mobile
sections: [ui, navigation, state, performance]
tags: [android, compose, kotlin, native]
requires: []
---

# Android Jetpack Compose

Adapted from [Agentic Awesome Skills: android-jetpack-compose-expert](https://github.com/sickn33/agentic-awesome-skills/blob/main/skills/android-jetpack-compose-expert/SKILL.md). Its upstream catalog identifies this skill as community contributed and safe. The source repository states that skill content is CC BY 4.0 unless an individual skill provides another license; check the upstream notice before redistribution.

## Use for
- Native Android features implemented with Jetpack Compose.
- Migrating an Android screen from XML views to Compose.
- Compose state, navigation, side effects, accessibility, or recomposition issues.

## Guidance
1. Inspect the Android Gradle configuration, version catalog, architecture, and AndroidX documentation before choosing APIs or dependencies. Upstream examples may pin old versions; do not copy them without checking current project and official docs.
2. Keep screen state immutable and expose observable state from the existing state holder (commonly `ViewModel` + `StateFlow`). Collect with lifecycle-aware APIs and keep mutable implementation details private.
3. Separate screen-level state and effects from reusable stateless composables. Keep one-off effects in effect APIs with stable keys; do not trigger side effects directly during composition.
4. Follow the project's navigation architecture and current typed-route APIs. Avoid inventing dependencies or replacing the existing stack without need.
5. Design loading, empty, error, and success states. Provide semantic labels, accessible actions, sufficient touch targets, and support for system font scaling.
6. Diagnose recomposition with measurements before optimizing. Keep composables stable, lazy-load long collections, and avoid expensive work inside frequently recomposed functions.
7. For migration, move one screen at a time and preserve existing behavior and accessibility.

## Checklist
- [ ] APIs and dependency versions were checked against the project and current Android docs
- [ ] UI state is observable, immutable at the UI boundary, and lifecycle-aware
- [ ] Side effects do not run directly during composition
- [ ] Loading, empty, error, and success states are handled where applicable
- [ ] Semantics, font scaling, and touch targets are addressed
- [ ] Performance changes are based on observed recomposition or profiling evidence
