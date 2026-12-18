# Laravel Go model and transfer contracts

Use models within their owning module and explicit typed structs for published cross-module and serialized data.

Database model fields are not automatically stable client or module contracts. Explicit input, output, and message shapes keep persistence changes from silently
changing data consumed elsewhere.

**Rules:**

- Within a module, pass models and framework types directly when they express the operation. Do not add a transfer struct solely for an internal call.
- Use a published typed struct for structured data crossing a module boundary or serialization boundary. Primitive identifiers and enums may cross when they
  fully express the contract. Do not embed a live model in the transfer struct.
- Use named input structs and boundary validation for HTTP input. Return explicit response structs for JSON and Inertia application records, with deliberate
  JSON tags and only fields the consumer may see. Inertia owns its page envelope.
- Use typed job payloads or identifiers; do not send a live model snapshot. Construct transfer structs with ordinary Go field literals unless a constructor
  enforces an invariant, normalizes input, or supplies a derived default.
- Do not widen a typed contract into a loosely keyed map at a serialization boundary.
- {{GEN:identify where the project keeps published input, output, and message structs and how it generates client types when applicable.}}

**Example:**

Map a model's ID and display name into a response struct with explicit JSON tags. Pass the model inside its owning module rather than publishing the model
itself as a cross-module or HTTP contract.

> Severity for plan review: **WARN**.
