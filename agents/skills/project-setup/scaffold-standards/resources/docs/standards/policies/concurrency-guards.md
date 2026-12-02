# Concurrency Guards

When workers in different processes need mutual exclusion, use a distributed lock scoped to the entity it protects. This policy covers cross-process coordination;
it does not govern access to objects shared within one process.

A row lock ties the mutex lifetime to a database transaction, which means the worker holds an open connection for the entire critical section. When that section includes
a slow external call, the connection pool exhausts and throughput collapses. A dedicated lock is cheap, observable, and decouples the mutex from the storage write —
transactions still wrap the actual write for atomicity, but the concurrency guard is a separate layer above it.

**Rules:**

- Acquire a distributed lock with an explicit time-to-live and an explicit wait timeout. Reserve database row locks for an atomic multi-row write inside a single
  transaction.
- Lock keys are scoped to the entity so unrelated work does not contend, and they follow [Cache Key Naming](./cache-key-naming.md).
- Never hold a lock across an unbounded operation. If a slow external call is unavoidable, keep the lock's TTL longer than the call's own timeout and make the work
  idempotent anyway.
- Atomic multi-row writes that must succeed or roll back together are wrapped in a transaction — that is the right tool for atomicity, not for concurrency.
- Do not stack a row lock and a distributed lock on the same critical section; pick one.
- {{GEN:if the project uses a distributed lock, name its mechanism and backing store, the acquire-and-run idiom, and what happens when the wait timeout expires.
  Otherwise omit this bullet.}}

**Example:**

{{GEN:if the project uses distributed locks, show a short {{PRIMARY_LANGUAGE}} snippet using its real lock API, with a transaction around only the database write if
needed. Otherwise omit this example.}}

> Severity for plan review: **WARN**.
