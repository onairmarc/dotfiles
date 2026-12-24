# Eloquent, Form Requests, JsonResources, and DTOs

Use framework primitives and simple data shapes when they make the behavior clear. Add a Form Request, resource, or DTO when validation complexity, a meaningful
contract, or reuse warrants it. Preserve external response shapes and avoid exposing fields that consumers must not see.

**Rules:**

- Within a module, in-process work passes Eloquent models, collections, and enums directly. Do not introduce a DTO solely for an internal call.
- Validate requests at the boundary, inline or with a Form Request as appropriate.
- Use a resource or DTO when it adds a useful shared representation or contract; simple inline shapes are acceptable.
- Choose job payloads based on the state and serialization semantics the job needs.
- A DTO's shape is its list of public typed properties. Do not write a constructor whose body only assigns its own promoted parameters to properties; keep or add
  a constructor **only** when its body does real work — normalization, derived defaults, invariant checks.
- {{GEN:name the DTO namespace and base type this project uses given {{MODULE_LAYOUT}}. If the project exposes controller endpoints, also name its Form Request
  and `JsonResource` namespaces and where each lives within a module. Detect and confirm.}}

**Example:**

{{GEN:show a simple framework-native payload and a dedicated type only where it protects a meaningful contract.}}

> Severity for plan review: **WARN**.
