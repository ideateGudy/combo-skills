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
2. Run applicable checks in order: static checks, tests, build/package, security, deployment smoke, rollback evidence. Execute only the configured command arrays; avoid interpolating profile values into a shell string.
3. Record command, exit status, and relevant artifact/URL or manual evidence for each required gate. A disabled, missing, or unobserved required check is a readiness gap.
4. Keep release readiness separate from workspace setup health. Passing local checks alone does not prove a deployment or rollback succeeded.

## Checklist
- [ ] Release target matches the project's real delivery channel
- [ ] Required checks map to existing scripts, CI jobs, or documented manual evidence
- [ ] No guessed commands or secrets were added
- [ ] Every required check has current evidence before a release claim
- [ ] Deployment and rollback evidence is reported separately from local checks
