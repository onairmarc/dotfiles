# Laravel Go queue jobs

Define queued work as explicit jobs with replay-safe effects, typed payloads, and deliberate retry and timeout settings.

Workers can fail after an effect succeeds but before acknowledging the job. A retry must not repeat that effect. Explicit settings make failure behavior a
choice rather than an implicit framework default.

**Rules:**

- Keep listeners synchronous; dispatch a job when listener work must run in the background. Register job types using the project's installed framework
  convention.
- Declare attempt count or retry window, backoff, and timeout explicitly for each job using the installed queue options. Pass the job's context to its I/O so
  cancellation can stop it.
- Make each effect safe to replay through an atomic transition or a replay-safe recipient. A distributed lock prevents overlap but does not deduplicate a
  later attempt.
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
