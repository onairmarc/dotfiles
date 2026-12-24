---
name: cache-lock-guide
description: Apply this skill when implementing concurrency guards, mutex patterns, idempotency checks, or duplicate-operation prevention in a Laravel application — such as preventing double-submissions, race conditions on model state transitions, or any situation where lockForUpdate() might otherwise be used.
---

## Cache Lock Rule

Choose the simplest mechanism that protects the concurrency invariant. Use a transaction or `lockForUpdate()` for short database-only work when enough and
supported by the database engine; use `Cache::lock()` when coordination must extend outside the database transaction. A lock alone does not make later retries
idempotent.

**Correct pattern:**

```php
Cache::lock("resource.{$this->id}.action", ttl: 10)->block(5, function (): void {
    DB::transaction(function (): void {
        // re-check state inside the transaction
        // perform atomic writes
    });
});
```

**For database-only work, a row lock may be enough if the database engine supports it:**

```php
DB::transaction(function (): void {
    $model = Model::where('id', $this->id)->lockForUpdate()->first();
    // Check and update state within the transaction.
});
```

**Common lock key conventions used in this codebase:**

- `"article.{$id}.submit-for-approval"` — prevent concurrent approval submissions
- `"approval-workflow.{$id}.review"` — prevent concurrent approve/reject

Use `->block($seconds, $callback)` to wait for the lock. If the lock cannot be acquired within the timeout, Laravel throws a `LockTimeoutException`.
