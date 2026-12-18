# Laravel Go ambient log context

Use context-aware structured logging and carry the right scope into each operation.

Laravel Go attaches request, job, and other execution identifiers to context-aware log lines. Values added with its logging context can also travel to queued
jobs, but arbitrary Go context values are not a substitute for documented queue propagation. A loop across tenants must not keep the previous tenant's context.

**Rules:**

- Pass the current context to `slog` context methods. Inspect the project's middleware and log setup before adding a field that is already present.
- Add only event-specific fields at the log call. Use the framework's context API for values shared across an operation, and avoid logging secrets or personal
  data.
- For a loop across tenants or accounts, derive a new context for each iteration and pass it to that iteration's work. Keep the parent context for the next
  iteration so values do not leak across scopes.
- Verify which values are propagated to queued jobs by the installed version. Use hidden context only for values that must travel but must not appear in logs;
  do not assume arbitrary `context.WithValue` values cross a queue boundary.
- {{GEN:identify the project's ambient keys, where each is set, and which values the installed framework propagates to jobs.}}

**Example:**

Derive `tenantCtx := log.With(ctx, "tenant", tenantID)` for each tenant and pass `tenantCtx` to that tenant's work. Use the original `ctx` for the next tenant.

> Severity for plan review: **WARN**.
