---
name: backend-docker-patterns
description: Multi-stage Dockerfiles, non-root container security, Docker Compose local stacks, healthchecks, and layer caching. Use when containerizing services or writing Compose files. Not for Kubernetes manifests.
platform: backend
sections: [docker, devops, packaging]
tags: [docker, compose, containers, security]
requires: []
---

# Docker & Compose Patterns

Ported from `affaan-m/ECC` (`docker-patterns`). Build small, reproducible, non-root containers for local dev and production.

## When to use
- Writing or optimizing `Dockerfile`, `.dockerignore`, or `docker-compose.yml`
- Hardening container security (non-root user, minimal base image, no leaked build secrets)

## When NOT to use
- Multi-cluster Kubernetes/Helm orchestration beyond local Compose & container builds

## Steps
1. **Use multi-stage builds**: Separate `deps`, `builder`, and `runner` stages so devDependencies, compilers, and build caches never ship in the final image.
2. **Order layers for cache hits**: Copy `package.json` + lockfile and run `npm ci` *before* `COPY . .`.
3. **Add `.dockerignore`**: Exclude `node_modules`, `.git`, `.env*`, `dist`, and test artifacts to keep build contexts fast and secret-free.
4. **Run as non-root**: Create and switch to a dedicated non-root user (`USER node` or `adduser`) in the final stage.
5. **Define real healthchecks**: In `docker-compose.yml` and `Dockerfile`, add `HEALTHCHECK` and `depends_on: { db: { condition: service_healthy } }` so services wait for readiness, not just port bind.

## Code / commands
```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
USER node
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package*.json ./
RUN npm ci --omit=dev
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

## Pitfalls
- Copying `.env` or `.git` into the image because `.dockerignore` is missing.
- Running production containers as `root`.
- Using `latest` base image tags instead of pinned major/alpine versions (`node:22-alpine`).

## Checklist
- [ ] Multi-stage `Dockerfile` separates build deps from production runtime
- [ ] `.dockerignore` excludes `.git`, `node_modules`, and `.env*`
- [ ] Final container runs as non-root `USER`
- [ ] Compose services use `healthcheck` + `condition: service_healthy`
