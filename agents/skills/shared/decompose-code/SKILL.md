---
name: decompose-code
description: >-
    Break a large file, component, service, or tangled workflow into cohesive pieces. Use when a user asks to decompose code, separate responsibilities,
    or make a complex concept easier to maintain.
---

# Decompose code

Break the requested code into pieces that own understandable responsibilities. Preserve behavior by default. When the user also requests behavior changes, identify
and test those changes separately from the structural move. For a review-only request, report the proposed boundaries and stop before editing.

## Establish the contract

1. Read the target, its callers, callees, registrations, tests, and project rules. Trace data, state, events, permissions, persistence, and error handling across
   each affected boundary. Inspect installed framework and library behavior when the design depends on it.
2. Record the observable contract: inputs and outputs, public entry points, side effects and ordering, asynchronous work, cancellation, retries, and recovery.
   Identify durable or externally consumed interfaces and generated files. Keep existing user changes intact.
3. Run the smallest existing tests and checks that cover the contract before editing. Add a regression test when a behavior or failure path lacks proof. A refactor
   starts only after its preservation boundary and verification path are clear.

## Choose boundaries

1. Name each responsibility by the job it performs and the state or invariant it owns. Group code that changes for the same reason. Trace a complete user or system
   action from entry point to result before assigning its pieces.
2. Prefer a small public interface with cohesive behavior behind it. Keep state transitions and their guards with the owner; pass the data and callbacks a consumer
   needs, not an unrelated collection of mutable internals. Keep lifecycle, cleanup, and failure recovery with the work they govern.
3. Make entry points compose meaningful pieces when that improves navigation. Extract domain-specific components or modules near their consumers. Share a primitive
   only when its contract applies to more than one real use; keep product-specific rules in the owning domain.
4. Check the proposed dependency direction, circular imports, component discovery, route registration, lazy loading, and public exports. Avoid moving code across a
   boundary that would change its lifecycle, dependency permissions, or externally supported API.
5. Compare the design against keeping the code together or deleting redundancy. Choose the fewest pieces that make ownership and change paths clearer. A shorter
   source file alone is not a successful decomposition; avoid pass-through wrappers, speculative helpers, and extra configuration.

## Design the developer API

Aim for the clarity and developer experience associated with Taylor Otwell's code: a caller should read like a description of the task, with domain-named
operations, explicit outcomes, and sensible defaults. Follow the host language and project conventions rather than copying Laravel syntax.

Keep the interface small and consistent. Put coordination and its invariants behind one owner instead of making each caller reconstruct the rules. For example, a
page editor's concurrency coordinator can expose named operations to begin and end relation changes and publication, plus the state needed to render controls.
Callers should not need to know how those decisions are stored. Make cleanup and failure behavior clear at the call site, including how a rejected operation is
reported and how an acquired guard is released.

Review the API from a real caller: can a reader see what happens and what can fail without opening several files? Can a caller misuse the interface, forget cleanup,
or assume a guarantee it doesn't provide? Revise names, ownership, or the call shape until the normal path is clear and the failure path is testable. Prefer the
project's native language and framework tools over a bespoke fluent interface.

## Preserve time and state

For asynchronous or interactive code, map each operation's state owner, optimistic changes, request, confirmed result, and rollback or reconciliation. Record which
operations conflict and why, including shared records, ordering, publication, navigation, and deletion. Keep independent work available; coordinate only operations
whose overlap can violate a demonstrated invariant.

Distinguish in-process guards from cross-request or cross-user guarantees. Preserve atomicity, ordering, idempotency, and server-side validation at their actual
owners. An uncertain response is not proof that a write failed: retain enough context to reconcile before retrying. Keep pending work and unsaved drafts intact
through rerenders, cancellation, failure, and navigation as the existing contract requires.

## Move and prove

1. Move one ownership boundary at a time. Update its imports, callers, tests, discovery rules, and required documentation in the same change. Keep the project
   buildable after each move and avoid unrelated behavior changes.
2. Recheck every affected entry point against the recorded contract. Test successful paths, permission boundaries, in-flight interactions, failure and retry,
   cancellation, and uncertain outcomes where relevant. For UI work, cover visible behavior and accessible controls, then inspect the rendered result when available.
3. Run the focused tests and project-required static checks after the move. Compare the final diff with the starting tree, check for stale references and redundant
   wrappers, and report the new owners, checks, and any verification that could not be performed.
