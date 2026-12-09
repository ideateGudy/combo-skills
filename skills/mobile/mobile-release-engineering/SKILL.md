---
name: mobile-release-engineering
description: Prepare Expo, Flutter, or native Android apps for signed store releases, privacy review, staged rollout, crash monitoring, and rollback.
platform: mobile
sections: [release, ci, signing, deployment]
tags: [mobile, release, signing, app-store, play-store]
requires: []
---

# Mobile Release Engineering

## Workflow
1. Identify whether the app uses Expo/EAS, Flutter, or native Android and inspect its actual build configuration. Keep platform-specific release instructions separate.
2. Confirm bundle/application identifiers, versioning, supported OS targets, permissions, entitlements, and store listing requirements from the project and current official platform documentation.
3. Keep signing keys and credentials in the CI or platform secret store. Verify access, backup, rotation, and recovery without printing secrets.
4. Build signed release artifacts in CI using the existing toolchain. Verify artifact identity, version, signing, and provenance before upload.
5. Review privacy disclosures, data collection, permissions, crash reporting, accessibility, and offline/error behavior for the release scope.
6. Use internal testing, staged rollout, and monitored release metrics. Define pause/rollback criteria and document how to halt rollout or ship a corrective version.
7. Report verified platform builds, store submission state, monitoring, and any manual release steps. Do not claim store readiness based only on a debug build.

## Checklist
- [ ] Stack and release toolchain are confirmed
- [ ] Signing secrets are isolated and release artifacts are verified
- [ ] Permissions, privacy disclosures, and identifiers are reviewed
- [ ] Release builds pass on each supported platform
- [ ] Staged rollout and pause/rollback criteria are documented
- [ ] Store readiness claims match observed evidence
