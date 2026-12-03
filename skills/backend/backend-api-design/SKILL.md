---
name: backend-api-design
description: Design consistent REST APIs with resource naming, HTTP status codes, cursor/offset pagination, idempotency, and error contracts. Use when creating or reviewing backend endpoints. Not for GraphQL schemas.
platform: backend
sections: [api, architecture, routing]
tags: [rest, api, pagination, idempotency, errors]
requires: []
---

# Backend API Design

Ported from `affaan-m/ECC` (`api-design` & `backend-patterns`). Build predictable, evolvable HTTP APIs.

## When to use
- Designing new REST endpoints, request/response contracts, or API versioning
- Adding pagination, filtering, sorting, or idempotency to endpoints

## When NOT to use
- Internal non-HTTP workers or pure GraphQL schema design

## Steps
1. **Model plural noun resources**: Use `/api/v1/users`, `/api/v1/orders/:id/items` (lowercase, kebab-case). Avoid verbs in URLs except rare non-CRUD actions (`/orders/:id/cancel`).
2. **Use semantic HTTP status codes**: `200` (OK), `201` + `Location` (Created), `204` (No Content), `400`/`422` (Validation), `401` (Unauthenticated), `403` (Forbidden), `404` (Not Found), `409` (Conflict), `429` + `Retry-After` (Rate Limited), `500` (never leak internals).
3. **Standardize error envelopes**: Return consistent machine-readable errors (`{ error: { code, message, details? } }`).
4. **Paginate all list endpoints**: Never return unbounded arrays. Support `limit` (capped, e.g. max 100) and cursor-based (`cursor`) or offset (`offset`) pagination with `nextCursor` / `total` metadata.
5. **Enforce idempotency on mutations**: Support `Idempotency-Key` headers for payment/order creation to prevent duplicate side effects on retries.

## Code / commands
```typescript
// Consistent error contract + Zod boundary validation
export function sendError(res: Response, status: number, code: string, message: string, details?: unknown) {
  return res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
}
```

## Pitfalls
- Returning HTTP `200` with `{ success: false, error: "..." }`.
- Returning unbounded `SELECT *` lists without a default/max `limit`.
- Breaking existing clients by changing response shapes without `/api/v2` or additive fields.

## Checklist
- [ ] Plural kebab-case resource URLs and semantic HTTP status codes used
- [ ] All list endpoints enforce bounded pagination (`limit` cap)
- [ ] Consistent error response envelope with no internal stack traces
- [ ] Input validated at the boundary; idempotency handled for critical mutations
