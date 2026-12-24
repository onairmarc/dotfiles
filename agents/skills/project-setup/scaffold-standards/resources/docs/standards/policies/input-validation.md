# Input Validation

Externally-supplied data is validated once, at the boundary it enters through; everything downstream assumes the input is already valid.

Keep entry-point rules, authorization, and messages together rather than repeating them in each layer. The handler itself can be the validation surface when
that keeps the code clear.

**Rules:**

- Validate external input at its entry point. Inline rules in a small handler when clear; extract a validation surface when complexity or reuse warrants it.
- Custom messages live with the rules they belong to — never split rule and message across files.
- Authorization is checked at the same boundary as validation, before any work begins.
- Client-side validation is a convenience only; the server remains authoritative and a rejection from it is the final word.
- {{GEN:name this project's validation surface for {{STACK}} — the request/schema/validator construct, where those types live given {{MODULE_LAYOUT}}, and how
  validated input reaches the handler. Detect and confirm. Include any documented exception the project deliberately allows.}}

**Example:**

{{GEN:show a small handler validating input at the boundary, or a dedicated validation surface when the project's complexity warrants one.}}

> Severity for plan review: **WARN**.
