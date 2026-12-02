# Thread safety for shared C# state

When callers can access the same instance concurrently and at least one can write, use a .NET type or operation that protects the whole required update.

Microsoft’s [.NET guidance on thread-safe collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/thread-safe/) explains that multiple threads can
add or remove items from concurrent collections “without requiring additional synchronization in user code.” It recommends generic collections for shared data that
threads only read. Choose based on who can access the instance and what behavior callers rely on.

**Rules:**

- Trace ownership and overlap, including callbacks that capture a local variable. Keep ordinary collections for sequential use (including across `await`) or for
  data safely published to readers with no further writes. An `async` method or a field declaration alone does not establish concurrent access.
- For shared mutations, prefer the built-in operation that matches the contract: `Interlocked.Increment` for a shared counter, `ConcurrentDictionary.TryAdd` for
  inserting a key only if absent, `ConcurrentQueue<T>` for FIFO, or `ConcurrentBag<T>` for unordered items that may include duplicates.
- Simplify code in the path you are changing. If a thread-safe type preserves behavior and removes manual synchronization, make the switch and remove the redundant
  lock. Check every use of the state and the lock for ordering, indexing, enumeration, and coordination with other state. Keep the change within the original task;
  leave unrelated collections and public contracts alone.
- Use explicit synchronization when the type cannot enforce the whole invariant. For example, checking a capacity limit and then adding an item must be one decision
  for all writers. A concurrent collection makes neither that sequence nor mutations to the objects it contains atomic.

**Example:**

Parallel workers append matching IDs to a private `List<int>` under a lock used only for `Add`. The caller needs all matches, including duplicates, in sorted order.
Use a `ConcurrentBag<int>` and drop the lock: sorting after the workers finish preserves the result.

```csharp
var matches = new ConcurrentBag<int>();
Parallel.ForEach(ids, id =>
{
    if (IsMatch(id))
    {
        matches.Add(id);
    }
});

return matches.OrderBy(id => id).ToList();
```

If callers instead depend on insertion order or positional access, a bag would change behavior. Keep the ordered representation and protect the operations that need it.

> Severity for plan review: **BLOCK**.
