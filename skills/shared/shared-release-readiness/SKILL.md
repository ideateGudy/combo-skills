---
name: shared-release-readiness
description: Configure and verify project-specific release gates from declared build, test, security, deployment, and rollback checks without guessing commands or claiming unsupported readiness.
platform: shared
sections: [release, deployment, ci, operations]
tags: [release, deployment, ci, readiness, rollback]
requires: [shared-verification-loop]
---

# Shared Release Readiness

Use `.agent/RELEASE_CHECKS.json` as the project's release gate configuration. The baseline installs a starter file; tailor it to the actual project before relying on it.

## Configure
1. Inspect project manifests, CI workflows, hosting/build configuration, and release documentation.
2. Set `releaseTarget` to the actual destination or distribution channel.
3. For each applicable check, set `required` deliberately and fill `command` as an argument array whose executable and arguments match an existing script or documented CI command. Use `[]` only when no local command applies; describe the external/manual evidence in the release plan.
4. Keep build, typecheck, lint, tests, and security required when the project supports them. Add or remove check entries only when the release process justifies the change. Add deployment smoke and rollback checks when those actions are configured and safe to run.
5. Never invent package scripts, deployment providers, secret names, or rollout commands. Do not put credentials or secret values in the file.

## Run
1. Parse the profile and review each required check against current project scripts and CI. If a configured command no longer exists, stop and update the profile with the project owner or source-of-truth configuration.
2. Preview with `node .agent/.skills-source/scripts/release.mjs --dry-run --target .`; this validates the profile and configured package scripts without executing checks.
3. Run `node .agent/.skills-source/scripts/release.mjs --target .` to execute configured argv commands without a shell. The runner enforces a timeout, stores sanitized results in `.agent/RELEASE_REPORT.json`, and exits non-zero if a required check is unconfigured, invalid, or fails.
4. Classify checks with `kind`: `command` for local checks, `deployment` for staging/production deployment commands, `rollback` for rollback commands, and `manual` for evidence gates with an empty command. Set `environment` to `local`, `staging`, `production`, or `any`. Deployment and rollback commands are skipped unless the matching environment and `--include-deployments` or `--include-rollbacks` flag are supplied.
5. Supply each required manual evidence reference with `--evidence <check-id>=<artifact-or-record-url>`. Do not include credentials or secret query values. A missing or unsafe reference fails the required manual check.
6. Inspect the report's git revision, dirty state, release-profile hash, and skill-lock hash alongside the individual check results. A skipped, missing, or unobserved required check remains a readiness gap even if local checks pass.
7. Keep release readiness separate from workspace setup health. Passing local checks alone does not prove a deployment or rollback succeeded. A required live gate skipped by missing opt-in while its environment is selected blocks readiness; checks for other environments remain visibly unselected.

## Checklist
- [ ] Release target matches the project's real delivery channel
- [ ] Required checks map to existing scripts, CI jobs, or documented manual evidence
- [ ] No guessed commands or secrets were added
- [ ] Every required check has current evidence before a release claim
- [ ] Deployment and rollback evidence is reported separately from local checks
- [ ] Release report provenance points to the reviewed source and configuration
- [ ] Required checks for the selected environment were not skipped
