---
name: shared-error-handling
description: Design typed error hierarchies, Result patterns, bounded retries with jitter, circuit breakers, and safe user-facing error boundaries. Use when building APIs, clients, or async workflows. Not for static UI.
platform: shared
sections: [architecture, api, reliability]
tags: [errors, retries, circuit-breaker, reliability]
requires: []
---

# Error Handling & Resilience

Ported from `affaan-m/ECC` (`error-handling`). Fail fast, surface structured errors at boundaries, and never swallow failures silently.

## When to use
- Designing domain error classes or API error contracts
- Adding retries, timeouts, or circuit breakers around external HTTP/DB calls
- Reviewing `try/catch` blocks for silent failure swallowing

## When NOT to use
- Pure static styling or copy-only changes

## Steps
1. **Use typed domain errors**: Define a base `AppError(message, code, statusCode, details?)` with `Object.setPrototypeOf(this, new.target.prototype)` (or a `Result<T, E>` union for expected failures).
2. **Never swallow errors**: Every `catch` block must either handle/recover explicitly, wrap and re-throw with context, or log structured error details. Empty `catch {}` blocks are forbidden.
3. **Separate user vs. developer messages**: Return safe, actionable messages to clients/UI; log stack traces, request IDs, and internal causes server-side only.
4. **Bound retries & timeouts**: Retry *only* transient failures (network/429/503) on idempotent operations using exponential backoff + jitter (`min(cap, base * 2^attempt) + randomJitter`) and a hard `maxAttempts` (e.g. 3).
5. **Add timeouts to every external call**: Use `AbortSignal.timeout(ms)` on `fetch` so hung upstreams cannot exhaust worker threads/connections.

## Code / commands
```typescript
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode = 500,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
```

## Pitfalls
- Empty `catch (err) {}` or `catch { return null; }` hiding real outages.
- Retrying non-idempotent `POST` mutations or `400`/`401`/`404` client errors.
- Returning raw `err.stack` or SQL error strings in HTTP responses.

## Checklist
- [ ] Zero silent `catch` blocks; every error handled, logged, or re-thrown
- [ ] Typed error classes or `Result` unions used across module boundaries
- [ ] External calls have explicit timeouts (`AbortSignal.timeout`) and bounded idempotent retries
- [ ] User-facing errors never leak stack traces or internal secrets
