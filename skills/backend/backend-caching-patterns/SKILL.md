---
name: backend-caching-patterns
description: Implement cache-aside, stampede protection, TTL jitter, invalidation, and rate limiting for backend APIs. Use when optimizing hot reads or protecting endpoints from abuse. Not for client-side state.
platform: backend
sections: [performance, caching, rate-limiting]
tags: [caching, redis, rate-limiting, performance]
requires: []
---

# Backend Caching & Rate Limiting

Ported from `affaan-m/ECC` (`backend-patterns`). Reduce database load and protect endpoints against spikes and abuse.

## When to use
- Optimizing slow or high-frequency read endpoints
- Adding Redis/in-memory caching or API rate limiting

## When NOT to use
- Client-side React/SWR/TanStack Query cache (use `shared-state-management`)
- Caching user-private data under shared/unscoped cache keys

## Steps
1. **Apply cache-aside for read-heavy paths**: Check cache -> on miss, fetch from DB -> populate cache with explicit TTL -> return.
2. **Scope cache keys safely**: Include tenant/user/version/query-hash in keys (`v1:user:${userId}:profile`) so private data never leaks across users.
3. **Prevent thundering herds & synchronized expiry**: Add random TTL jitter (`baseTtl + random(0, jitter)`) and coalesce concurrent misses for the same hot key where needed.
4. **Invalidate explicitly on writes**: Delete or update affected keys after DB commit; never leave stale authorization/permission caches unbounded.
5. **Add rate limiting at the edge/middleware**: Enforce sliding-window or token-bucket limits per IP/user on auth, search, and expensive endpoints, returning `429` with `Retry-After` and `X-RateLimit-*` headers.

## Code / commands
```typescript
function ttlWithJitter(baseSeconds: number, jitterSeconds = 30): number {
  return baseSeconds + Math.floor(Math.random() * jitterSeconds);
}

async function getCached<T>(key: string, ttlSec: number, loader: () => Promise<T>): Promise<T> {
  const hit = await cache.get(key);
  if (hit) return JSON.parse(hit) as T;
  const fresh = await loader();
  await cache.set(key, JSON.stringify(fresh), 'EX', ttlWithJitter(ttlSec));
  return fresh;
}
```

## Pitfalls
- Caching `null`/error responses for long TTLs without short negative-cache bounds.
- Omitting user/tenant IDs from cache keys (cross-tenant data leak).
- Using unbounded in-memory `Map` caches without max-size/LRU eviction (memory leak).

## Checklist
- [ ] Cache keys include version and tenant/user scope where applicable
- [ ] Explicit TTL + jitter set; bounded eviction for in-memory caches
- [ ] Write paths invalidate or update corresponding cache keys
- [ ] Auth and expensive endpoints protected by rate limiting (`429` + `Retry-After`)
