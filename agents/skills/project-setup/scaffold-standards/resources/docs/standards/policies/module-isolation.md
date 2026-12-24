# Module Isolation

Keep module ownership clear without adding a service solely to cross a directory or module boundary. Use the owning module's established public surface and
route mutations through it when needed to preserve validation, events, or other invariants. A direct read is appropriate when it is the clearest solution and
does not bypass a meaningful boundary.

This file carries the **full boundary contract**: the policy rules below, then the reach model — where the boundaries run, what counts as published, how a
service method is written, and the per-module working list.

**Rules:**

- Use an existing public operation when it owns required behavior. Add a service method only when it protects an invariant, a real boundary, or shared behavior.
- Allow direct reads and simple in-process values when they are clear and do not bypass an established boundary.
- Keep mutations, events, and background work with their owner when their invariants or side effects require it.
- Adding or removing a long-lived cross-module touchpoint follows [When the boundary moves](#when-the-boundary-moves).
- {{GEN:name this project's modules given {{MODULE_LAYOUT}}, where a module's service classes live and how another module resolves one in {{PRIMARY_LANGUAGE}}
  (interface/contract directory, facade, container binding, public package export), and which module holds shared primitives. Detect and confirm.}}

**Example:**

{{GEN:show a direct read where appropriate and a mutation through an existing owner operation that preserves a real invariant.}}

> Severity for plan review: **BLOCK**.

---

## The reach model

How **{{PROJECT_NAME}}** treats reach across `{{MODULE_LAYOUT}}` — where the boundaries are, what counts as published, and what a coding agent should be
confident about.

### Principles

1. **Protect real boundaries.** Respect established public contracts and place invariants with their owner.
2. **Keep simple access simple.** Use a direct read where it does not bypass a meaningful boundary. Extract shared behavior when it earns its cost.
3. **Preserve mutation behavior.** Use the owner's operation when validation, events, or other side effects depend on it.

### What "public" means

A module's published surface is the set of things other modules may rely on for the long term.

{{GEN:list any established public module contracts and genuinely internal implementation details, using the project's actual layout and conventions.}}

### Writing the service method

When an owning service is needed, name its operation for the behavior it provides and keep its invariants with it. Do not add a pass-through method solely
because a caller lives in another module.

### What is allowed

{{GEN:describe the project's actual module boundaries and any operations that must go through an owner to preserve invariants.}}

### Exported contracts (boundary types)

Use a dedicated boundary type when it protects a meaningful contract or reduces duplication. Simple in-process values and framework-native serialized shapes
are appropriate when clear. See [Data Transfer Objects](./data-transfer-objects.md).

{{GEN:name the concrete boundary-type mechanism this project uses (the DTO library, resource class, or serialization type for {{PRIMARY_LANGUAGE}}/{{STACK}})
and the exact situations that require it. Omit if the project has no distinct boundary-type convention.}}

### Published surface per module — working list

This table is the working contract. Update it in the same change that alters a module's surface.

{{GEN:a table with a row per module discovered in {{MODULE_LAYOUT}}, columns "module", "public services/contracts", "public events", "public DTOs/value
objects". Fill from what is detectable and mark leaf consumers as such. Ask the user to confirm the module list. If the project is a single module, replace this
whole section with a one-line note that boundaries do not yet apply.}}

### When the boundary moves

Adding a long-lived cross-module touchpoint (a contract another module will rely on, or a public signature change with cross-team consumers):

1. Coordinate with the owning module's maintainer — that coordination is the point of the table.
2. Add the touchpoint to the working list above.
3. Update the owning module's `AGENTS.md` if the touchpoint introduces a commitment future refactors must respect.
4. Verify the touchpoint with checks proportional to its risk.

Removing a cross-module touchpoint: remove every external consumer first, then update the table, then remove the touchpoint in a follow-up change.
