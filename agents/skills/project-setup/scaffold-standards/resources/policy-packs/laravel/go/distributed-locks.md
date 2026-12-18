# Distributed locks in Laravel Go

Use a shared atomic cache lock for cross-process mutual exclusion, and a database transaction for atomic database writes.

A process-local lock cannot coordinate multiple servers. A cache lock separates the critical section's lifetime from the database transaction, while a
transaction keeps related writes atomic. A lock alone does not make a later retry safe.

**Rules:**

- Scope each lock key to the protected entity and follow [Cache Key Naming](./cache-key-naming.md) when that policy is written. Preserve existing keys across
  deployments.
- Use a shared lock-capable store for cross-process work. An in-memory store is process-local, and a discard store does not enforce locks.
- Set an explicit lifetime and wait limit. Handle acquisition failure, timeout, and backend errors. Prefer the installed acquire-and-run API that releases on
  return; if acquiring manually, release the lock and handle its release result.
- Take the lock before starting an enclosed database transaction so it covers the commit. Reserve row locks for atomic multi-row database work; do not stack a
  row lock and a distributed lock for the same critical section.
- Do not hold a lock across an unbounded external call. Bound the operation, account for expiration or lost ownership, and make effects safe to retry.
- {{GEN:name the project's installed lock API, shared backing store, key convention, timeout behavior, and any lock-refresh strategy.}}

**Example:**

Use `cache.Lock(key, ttl).BlockRun(ctx, wait, callback)` to protect a bounded operation, and open any transaction inside the callback. Handle the returned error.

> Severity for plan review: **WARN**.
