# Laravel Go model factories

Create test models through shared factories and named states, with explicit relationships and only the data each test needs.

Laravel Go factories provide typed model defaults and reusable states. Their relationship helpers avoid repeated setup while letting tests reuse existing
parents instead of creating unnecessary rows.

**Rules:**

- Give each model used in tests a shared factory and use named states for meaningful variants. Keep factory definitions and states in the project's factory
  package; do not create per-test-file model builders or wrappers around factory calls.
- Declare required relationships in the factory. Use the framework's relationship helpers and reuse a parent where appropriate; explicitly connect models when
  the relationship is the subject of the test.
- Prefer named states to repeated collections of overrides. Assert values the test sets or values returned by the factory, not incidental defaults.
- Use lazy factory relationships rather than inserting a parent during factory definition. Never cache an ID across test transactions that may roll it back.
- Use the installed faker's reusable password hash rather than hashing on every model creation. Do not add a separate process-global cache without verifying
  its lifetime and isolation.
- Use a non-persisting factory operation for tests that do not need a database. For bulk inserts, account for skipped hooks, events, and callbacks.
- {{GEN:identify the project's factory package, typed state and relationship APIs, and its test database isolation from the installed framework documentation.}}

**Example:**

```go
user := client.Create(factories.User)
posts := client.CreateMany(3, factories.Post.For(user))
```

The factory supplies valid defaults and reuses the explicit parent for all three posts.

> Severity for plan review: **BLOCK**.
