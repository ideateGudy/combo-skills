---
name: backend-database-migrations
description: Safe, reversible database migration patterns including expand-contract zero-downtime renames, concurrent indexes, and batched backfills. Use when altering schemas or planning rollbacks. Not for read-only queries.
platform: backend
sections: [database, schema, migrations]
tags: [migrations, postgresql, prisma, drizzle, zero-downtime]
requires: []
---

# Database Migration Patterns

Ported from `affaan-m/ECC` (`database-migrations`). Execute schema and data changes without locking production tables or breaking running app instances.

## When to use
- Adding, renaming, or dropping tables, columns, or constraints
- Creating indexes on populated production tables
- Running data backfills or planning zero-downtime rollbacks

## When NOT to use
- Read-only query tuning or index-only `EXPLAIN ANALYZE` work (use `backend-postgresql`)

## Steps
1. **Keep migrations immutable & separated**: Never edit an already-deployed migration; separate DDL (schema) from DML (data backfill) into distinct migrations.
2. **Use Expand-Contract for breaking changes**:
   - *Expand*: Add new nullable column/table, dual-write in app code.
   - *Backfill*: Migrate existing rows in small batches (`LIMIT 1000` with brief pauses) to avoid replication lag and table locks.
   - *Switch & Contract*: Read from new column, then drop old column in a later deploy.
3. **Create indexes concurrently**: In PostgreSQL, use `CREATE INDEX CONCURRENTLY` (outside a transaction block) so writes aren't blocked.
4. **Bound lock waits**: Set `SET lock_timeout = '3s';` before `ALTER TABLE` so a queued DDL lock doesn't pile up behind long-running queries and take down the app.
5. **Verify UP + rollback plan**: Test migrations against production-like row counts before deploying.

## Code / commands
```sql
-- Safe index creation on large PostgreSQL tables (run outside transaction)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_status
  ON orders (user_id, status);

-- Safe bounded-lock column addition
SET lock_timeout = '3s';
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
```

## Pitfalls
- Adding a `NOT NULL` column without a non-volatile default on a populated table.
- Running `CREATE INDEX` without `CONCURRENTLY` on high-traffic tables.
- Renaming a column in one step while old app containers are still running.

## Checklist
- [ ] Schema (DDL) and data backfill (DML) kept in separate migrations
- [ ] Expand-contract used for renames/deletes across rolling deploys
- [ ] Indexes on populated tables use `CONCURRENTLY`
- [ ] `lock_timeout` set and rollback/forward-fix path documented
