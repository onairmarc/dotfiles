# Laravel Go queue jobs

Define queued work as explicit jobs. Prevent harmful repeated effects and override retry defaults when the job needs different settings.

Workers can fail after an effect succeeds but before acknowledging the job. A retry must not repeat that effect. Explicit settings make failure behavior a
choice rather than an implicit framework default.

**Rules:**

- Keep listeners synchronous; dispatch a job when listener work must run in the background. Register job types using the project's installed framework
  convention.
- Use queue defaults when suitable; override retry and timeout settings when the job warrants it. Pass context to I/O when cancellation is needed.
- Prevent harmful repeated effects using an atomic transition or replay-safe recipient when needed. A distributed lock does not deduplicate a later attempt.
- Give jobs primitive identifiers or typed transfer payloads, not live model snapshots. Load current state when needed and handle missing records explicitly.
- Preserve the context the worker provides. For work spanning tenants or accounts, derive the correct context per iteration. Verify which dispatch context
  values the installed queue propagates rather than assuming arbitrary Go context values are serialized.
- Return errors so the worker can retry or record failure. Avoid routine start and completion logs; report actionable failures once and log business events
  where they occur.
- When dispatching inside a transaction, use its context. Confirm the project's recovery mechanism for a queue push that fails after the database commits.
- {{GEN:identify the job registration, queue backend, retry options, context propagation, and failure reporting used by the installed version and project.}}

**Example:**

A contact-sync job carries a contact ID and sends a replay-safe update under that stable ID. Its `JobOptions` explicitly sets `Tries`, `Backoff`, and
`Timeout`, and its `Handle` returns failures to the worker.

> Severity for plan review: **WARN**.
