# Laravel Go model and transfer contracts

Use framework-native values or inline typed shapes for simple data. Add a transfer struct when a meaningful contract or reuse warrants it.

Database model fields are not automatically stable client or module contracts. Explicit input, output, and message shapes keep persistence changes from silently
changing data consumed elsewhere.

**Rules:**

- Within a module, pass models and framework types directly when they express the operation. Do not add a transfer struct solely for an internal call.
- Validate HTTP input at the boundary and expose only fields the consumer may see. Use named structs when they clarify a contract or avoid duplication.
- Choose job payloads based on the state and serialization semantics the work needs. Construct transfer structs with ordinary Go field literals unless a
  constructor enforces an invariant, normalizes input, or supplies a derived default.
- {{GEN:identify where the project keeps published input, output, and message structs and how it generates client types when applicable.}}

**Example:**

Map a model's ID and display name into a response struct with explicit JSON tags. Pass the model inside its owning module rather than publishing the model
itself as a cross-module or HTTP contract.

> Severity for plan review: **WARN**.
