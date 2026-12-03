# Eloquent, Form Requests, JsonResources, and DTOs

Within a module, in-process work passes Eloquent models and framework primitives. When the project exposes controller endpoints, their input enters through Form
Requests and `JsonResource` subclasses represent outgoing application data. A DTO appears at structured cross-module and serialization boundaries. A DTO's shape is its list of
public typed properties, not a promoted-and-assigned constructor.

An Eloquent model belongs to its owning module and is not a stable external contract. At an HTTP boundary, a Form Request owns validation and authorization, and a
`JsonResource` owns the representation. A DTO is the stable, typed contract for structured data another module, worker, or external consumer receives. Keeping those
roles separate prevents a column rename or validation rule change from silently changing a public contract. A DTO reads best when it is only the property list — a
constructor that exists solely to promote and assign parameters is a second enumeration of every field in a fixed positional order.

**Rules:**

- Within a module, in-process work passes Eloquent models, collections, and enums directly. Do not introduce a DTO solely for an internal call.
- {{GEN:if the project exposes controller endpoints, add this rule: "Every controller endpoint that accepts input type-hints a concrete `FormRequest`. A DTO is never
  the HTTP request contract — see [Request validation](./form-request-validation.md)." Otherwise omit this rule entirely.}}
- Return application data from JSON API endpoints through `JsonResource`. For an Inertia page, use resources to represent application records in props; middleware
  and controllers supply their respective props, and Inertia owns the page envelope. Never substitute a DTO for the resource at either output boundary.
- Use a DTO for structured data crossing a module boundary, including public service arguments and returns, emitted events, and other published contracts. Primitive
  identifiers and enums may cross a boundary when they fully express the contract.
- Use a DTO at serialization boundaries: queued job payloads and external integration clients.
- A queued job takes a DTO or primitive scalars — never a serialized model whose state will be stale on retry.
- A DTO never carries a live Eloquent model; map the fields it needs.
- A DTO's shape is its list of public typed properties. Do not write a constructor whose body only assigns its own promoted parameters to properties; keep or add a
  constructor **only** when its body does real work — normalization, derived defaults, invariant checks.
- {{GEN:name the DTO namespace and base type this project uses given {{MODULE_LAYOUT}}. If the project exposes controller endpoints, also name its Form Request and
  `JsonResource` namespaces and where each lives within a module. Detect and confirm.}}

**Example:**

{{GEN:if the project exposes controller endpoints, show a bad example where an Eloquent model crosses a module boundary and becomes the HTTP response, then show a
controller accepting a Form Request, passing a DTO to the service, and returning a `JsonResource`. Otherwise show a bad cross-module Eloquent-model argument and a good
DTO argument or return.}}

> Severity for plan review: **WARN**.
