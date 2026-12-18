# Laravel Go concurrent and background work

Choose the framework's task, background, queue, or workflow mechanism according to the work's lifetime and durability.

Request-bound tasks carry a context and return errors to their caller. Background work can outlive a response but is lost on a process crash and is not retried.
Work that must complete needs a durable mechanism rather than an untracked goroutine.

**Rules:**

- Prefer the installed `task` package for concurrent request-bound work. Pass each task's context to its operations, collect results, and handle errors.
- Bound fan-out to match downstream capacity. Do not access shared mutable state without synchronization.
- Use request background work only when losing it on a crash and receiving no automatic retry are acceptable. Copy needed request data before the handler
  returns; do not retain the request body or uploads.
- Use a queue for work that must survive process failure and follow [Background Jobs](./background-jobs.md) for retry and replay safety. Use a durable workflow
  when the process must persist across steps, sleeps, or external waits.
- When work depends on transactional writes, pass the transaction context and verify dispatch and failure behavior against the installed documentation.
  After-commit queue dispatch is not an atomic guarantee that committed data and a queued job both exist.
- {{GEN:identify the installed task and dispatch APIs, queue backend, and project-specific limits and durability requirements.}}

**Example:**

Use `task.Both` for two independent request-bound reads and handle its returned error. Queue a receipt instead of sending it in request background work when
the receipt must survive a process crash.

> Severity for plan review: **WARN**.
