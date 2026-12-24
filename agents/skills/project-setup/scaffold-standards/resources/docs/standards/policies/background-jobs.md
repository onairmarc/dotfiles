# Background Jobs

Assess the consequences of retrying background work. Make consequential effects replay-safe and override retry defaults when those defaults are unsuitable.

Worker crashes, deploys, and network blips will replay a job. A job that double-charges a card, double-sends an email, or double-applies a ledger entry on retry
is a defect, not bad luck. Review retry defaults for consequential work. Ambient context — the tenant, the account, the request correlation id — is propagated
by the dispatch machinery; re-establishing it inside the handler
is both redundant and dangerous, because a recycled worker can pin the wrong value.

**Rules:**

- Prevent harmful repeated effects after a worker fails to acknowledge success. Use a replay-safe operation or deduplication when needed; a lock alone does not
  deduplicate a later attempt.
- Use framework retry and timeout defaults when suitable; override them when the job's needs warrant it.
- Keep inherited context for work in the dispatching scope. When a job crosses scopes, set the correct context for each iteration and restore it afterward.
- Choose job payloads based on the state and serialization semantics the work needs. See [Data Transfer Objects](./data-transfer-objects.md).
- Let failures propagate so the retry machinery engages; do not catch-and-swallow to force a false success. See [Error Handling](./error-handling.md).
- Avoid routine job-start and job-completion logs. Report actionable failures once per [Error Handling](./error-handling.md); log business events where they
  occur.
- {{GEN:name this project's background-work mechanism, where job types live given {{MODULE_LAYOUT}}, the exact properties/attributes that declare the retry
  policy, and how ambient context is propagated. Detect and confirm.}}

**Example:**

{{GEN:show how the same job behaves when retried after its first effect succeeds but before the worker acknowledges success. Contrast a repeated effect with a replay-safe operation; show the retry settings and inherited context. A lock alone is not a replay-safe example.}}

> Severity for plan review: **WARN**.
