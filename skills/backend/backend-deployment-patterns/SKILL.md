---
name: backend-deployment-patterns
description: CI/CD pipelines, rolling/blue-green/canary strategies, readiness & liveness probes, graceful shutdown, and rollback gates. Use when preparing production releases or CI/CD. Not for local-only prototypes.
platform: backend
sections: [deployment, ci, release]
tags: [cicd, deployment, healthcheck, rollback]
requires: []
---

# Deployment & Release Patterns

Ported from `affaan-m/ECC` (`deployment-patterns`). Ship safely with automated gates, health probes, graceful shutdown, and instant rollback paths.

## When to use
- Configuring CI/CD pipelines (lint, typecheck, test, build, security scan)
- Adding `/healthz` (liveness) and `/readyz` (readiness) endpoints and `SIGTERM` shutdown handling
- Choosing rolling, blue-green, or canary rollout strategies

## When NOT to use
- Local-only prototypes or static client-only sites with no backend runtime

## Steps
1. **Separate liveness vs. readiness**:
   - `/healthz` (liveness): returns `200` if the process event loop is alive (no DB call).
   - `/readyz` (readiness): checks critical dependencies (DB, Redis) with short timeouts and returns `503` if unready.
2. **Handle graceful shutdown**: On `SIGTERM` / `SIGINT`, stop accepting new connections, drain in-flight requests, close DB/Redis pools, and exit `0` within the orchestrator's grace period.
3. **Gate CI before deploy**: Require typecheck, lint, unit/integration tests, production build, and `audit.mjs` secret scan to pass before pushing artifacts.
4. **Ensure backward compatibility for rolling deploys**: Old (`v1`) and new (`v2`) instances run simultaneously during rollout—keep API responses and DB schemas compatible across N and N-1.
5. **Define a rollback trigger**: Document exact error-rate/latency thresholds and the one-command rollback (previous image tag or blue/green traffic switch).

## Code / commands
```typescript
process.on('SIGTERM', async () => {
  server.close(async () => {
    await db.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
});
```

## Pitfalls
- Checking external third-party APIs inside `/healthz` (causes cascading pod restarts during an upstream blip).
- Killing the Node process immediately on `SIGTERM`, dropping in-flight HTTP requests.
- Deploying breaking DB/API changes without a rollback path.

## Checklist
- [ ] `/healthz` (liveness) and `/readyz` (readiness) endpoints implemented
- [ ] `SIGTERM` graceful shutdown drains requests and closes DB pools
- [ ] CI gates enforce build, typecheck, tests, and secret scan before deploy
- [ ] Rollback procedure tested/documented and changes are N-1 compatible
