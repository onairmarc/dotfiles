# Laravel Go model data access

Use model queries, relationships, and scopes for relational application data instead of raw SQL or untyped table access.

Model operations keep the application's model-level behavior at the data-access boundary. Low-level table operations and bulk writes can bypass hooks or
events, so an apparently equivalent query can change observable behavior.

**Rules:**

- Read and write relational application records through the framework's model API, relationships, and scopes. Do not use raw SQL or a low-level table builder
  as an application-data escape hatch; add a model when a table needs one.
- Use the framework transaction API for atomic multi-write operations and pass its callback context to every operation. Schema migrations use the schema
  builder; data migrations use models.
- Use model bulk operations only after checking the installed documentation for hooks, events, defaults, and timestamps they bypass.
- Use builder aggregates or bounded in-memory calculations instead of raw SQL expressions. A qualified column identifier is not a raw SQL expression.
- Bound reads of growing datasets with filters, pagination, streaming, or database aggregates. Do not fetch an unbounded table into memory.
- {{GEN:if non-relational stores are used, name their approved access APIs and bounded-read rules. Confirm any necessary exceptions with the user.}}

**Example:**

Use `model.Query[models.Post]().WhereEq("published", true).Count(ctx)` for a filtered aggregate rather than a handwritten SQL count.

> Severity for plan review: **BLOCK**.
