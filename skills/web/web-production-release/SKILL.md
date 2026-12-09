---
name: web-production-release
description: Prepare a web app for production deployment with environment validation, security headers, observability, rollout checks, and tested rollback procedures.
platform: web
sections: [deployment, ci, release, operations]
tags: [web, deployment, ci, security, rollback]
requires: []
---

# Web Production Release

## Workflow
1. Inspect the framework, hosting target, CI workflow, environment variables, and existing deployment process. Do not assume a provider or fabricate deployment commands.
2. Separate build-time public configuration from server-only secrets. Validate required variables at startup/build and ensure secrets never enter client bundles or artifacts.
3. Verify HTTPS, security headers, CSP, caching, source-map policy, error reporting, health checks, and privacy-safe operational logging against the app's architecture.
4. Gate releases on the repository's configured build, typecheck, lint, tests, dependency/security checks, and accessibility checks where applicable.
5. Use immutable artifacts and a staged or reversible rollout supported by the host. Document the exact rollback trigger and procedure; exercise it in a safe staging environment.
6. Confirm database/API compatibility with the previous deployed version before rollout. Coordinate migrations using expand/contract when applicable.
7. Report the deployment target, checks completed, rollback evidence, and unresolved release blockers. Never call a release production-ready based only on a successful local build.

## Checklist
- [ ] Hosting and framework commands were confirmed from project configuration
- [ ] Secrets and public environment values are separated
- [ ] Security headers, HTTPS, caching, and observability are reviewed
- [ ] CI gates use the configured project checks
- [ ] Rollback trigger and procedure are documented and exercised
- [ ] Release claim reflects observed evidence and outstanding risks
