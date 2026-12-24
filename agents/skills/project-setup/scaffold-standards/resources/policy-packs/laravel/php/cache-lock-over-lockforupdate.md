# Distributed locks in Laravel

Choose the simplest mechanism that protects the concurrency invariant. A transaction or `lockForUpdate()` can be enough for short database-only work when the
database engine supports the required locking semantics. When coordination must extend beyond a database transaction, use the project's `DistributedLock`
from `encoredigitalgroup/stdlib`.

`lockForUpdate()` ties the mutex lifetime to a database transaction, so a queue worker holds an open connection for the entire critical section. On a busy fleet
the connection pool exhausts quickly and throughput collapses. A cache lock is cheap, observable, and decouples the mutex from the storage write. Transactions
still wrap the actual write for atomicity; the concurrency guard is a separate layer above it.

**Rules:**

- When using a distributed lock, give each logical lock one concrete subclass. Its `scope(int|string $scope): static` builds the entity-scoped key and returns
  `static::named($key)`. The base
  class uses that exact string; it adds no class name or separator. Preserve existing keys across deployments. New keys follow
  [Cache Key Naming](./cache-key-naming.md).
- Call the concrete lock's `scope(...)->execute($callback)`. Set the TTL and maximum wait for this operation on the lock type. The base defaults are 30 seconds
  and zero seconds respectively; `withTtlSeconds()` and `withBlockSeconds()` override them on an instance. Account for `LockTimeoutException` on contention.
- Wrap writes that must succeed or roll back together in `DB::transaction(...)`. Row locks may coordinate database-only work.
- Do not combine a distributed lock and a row lock on the same critical section. Application code does not acquire cache locks directly.
- Never hold a lock across an unbounded external call; keep the TTL above the call's own timeout and make the work idempotent regardless.

**Example:**

```php
use EncoreDigitalGroup\StdLib\Objects\Support\DistributedLock;

class InvoiceRebuildLock extends DistributedLock
{
    private const PREFIX = 'invoice:rebuild:';
    protected int $ttlSeconds = 60;
    protected int $blockSeconds = 10;

    public static function scope(int|string $scope): static
    {
        return static::named(self::PREFIX . $scope);
    }
}

InvoiceRebuildLock::scope($invoiceId)->execute(fn () => $summary->rebuildFromLedger($invoiceId));
```

> Severity for plan review: **WARN**.
