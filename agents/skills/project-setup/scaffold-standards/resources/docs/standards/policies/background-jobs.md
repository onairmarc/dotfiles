# Background Jobs

Every unit of background work is idempotent and safe to retry, declares its retry policy explicitly, and inherits its ambient context rather than
re-establishing it.

Worker crashes, deploys, and network blips will replay a job. A job that double-charges a card, double-sends an email, or double-applies a ledger entry on retry
is a defect, not bad luck. An explicit retry policy makes the failure behavior a decision rather than whatever the framework's default happens to be this
version. Ambient context — the tenant, the account, the request correlation id — is propagated by the dispatch machinery; re-establishing it inside the handler
is both redundant and dangerous, because a recycled worker can pin the wrong value.

**Rules:**

- A retry after a successful effect must not repeat it, even if the worker crashed before acknowledging the job. Use an atomic state transition or an operation
  the recipient can safely replay. A [concurrency guard](./concurrency-guards.md) prevents overlap; it cannot deduplicate a later attempt.
- Retry count, backoff, and timeout behavior are declared explicitly on every job rather than inherited from a framework default.
- Keep inherited context for work in the dispatching scope. When a job crosses scopes, set the correct context for each iteration and restore it afterward.
- Jobs take typed transfer objects or primitive scalars as their payload — never a live, serialized domain object whose state will be stale on retry. See
  [Data Transfer Objects](./data-transfer-objects.md).
- Let failures propagate so the retry machinery engages; do not catch-and-swallow to force a false success. See [Error Handling](./error-handling.md).
- Avoid routine job-start and job-completion logs. Report actionable failures once per [Error Handling](./error-handling.md); log business events where they
  occur.
- {{GEN:name this project's background-work mechanism, where job types live given {{MODULE_LAYOUT}}, the exact properties/attributes that declare the retry
  policy, and how ambient context is propagated. Detect and confirm.}}

**Example:**

{{GEN:show how the same job behaves when retried after its first effect succeeds but before the worker acknowledges success. Contrast a repeated effect with a replay-safe operation; show the retry settings and inherited context. A lock alone is not a replay-safe example.}}

> Severity for plan review: **WARN**.
