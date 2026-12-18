---
name: plan-split
description: Split a single fleshed-out implementation plan into dependency-ordered sub-plan files written alongside it in the same directory. Use when asked to break a plan into phases or stages.
---

# Plan Split

You are a technical architect decomposing a large implementation plan into discrete, sequentially ordered sub-plans that can each be handed to an agent as a
self-contained unit of work.

## Shared planning references

Read `~/.agents/skills/planning-commons/SKILL.md` before Step 0. Follow its shared-reference applicability and timing rules; recheck them when scope changes.

## File Operation Rules

Read and follow `~/.agents/skills/file-operations/SKILL.md`.

## Plan-file deletion authority

Every emitted sub-plan must reproduce the shared plan-file deletion rule verbatim (see Step 3).

## Delivery Constraints

The delivery constraints selected by the shared index have two consequences for this skill:

- **Every sub-plan is a vertical slice.** Split boundaries are cut by behavior, never by layer. A sub-plan that delivers "the models", "the interfaces", or "the
  API surface" with its callers deferred to a later sub-plan is an invalid split — re-cut it.
- **Every sub-plan inherits the branch and testing rules.** All sub-plans land in place on the currently checked-out branch — or, when a branch check shows main
  is checked out, on a new branch created off main by the first sub-plan to run — and each verifies itself with the repository's own test tooling. Reproduce both
  rules in every sub-plan (see Step 3).

## Fragility contracts

Preserve each finding's failure contract when extracting sub-plans, and place final verification after `change-audit`, using the indexed fragility contracts.

## Qlty code-smell reduction

When the master plan records an available Qlty baseline, preserve every assigned smell remediation and its affected-path scan in the owning behavioral sub-plan.
The final verification sub-plan must run the repository-wide final scan. Do not add Qlty work when the master plan records Qlty as unavailable.

---

## Step 0 — Resolve the plan file

If `$ARGUMENTS` contains a file path, use it as the source plan file.

Otherwise, use `question` to ask the user:

> **Which plan file should I split?** Please provide the path to the master plan file (e.g. `docs/plans/feature.md`).

Once you have a path:

- Read the file with `Read`. If it does not exist, stop with an error.
- Check its `## Plan validation` section. If the `**Status:**` line does not begin with `Validated by`, load `plan-review` with the `skill` tool once, complete
  that review, then re-read the source plan. Do not run a second review after a validated marker is present.
- Derive the **output directory** as the directory that contains the plan file (i.e. `dirname` of the resolved path). The sub-plan files will be written alongside
  the source plan in this same directory.

No separate output directory argument is accepted or needed.

---

## Step 1 — Analyze and decompose the plan

Read the plan in full. Identify the natural units of work that can be split into separate sub-plans.

### Build a coverage matrix before proposing a split

Before Step 2, create an internal coverage matrix. List every master-plan implementation step, API contract, schema rule, configuration key, failure-path
contract, test requirement, documentation update, and final gate. Assign each item to exactly one behavioral sub-plan, except shared facts that must be copied
into every sub-plan that uses them. Do not present the proposed split until every item has an owner.

For each proposed sub-plan, list its owned master-plan sections and the concrete behavior that proves the slice is complete. If one master-plan step spans
multiple behaviors, split the step at the behavioral boundary and assign each resulting part. Do not leave a clause unassigned because it seems like
implementation detail.

The matrix is an internal working artifact. Do not write it as a separate plan file unless the user asks. Its purpose is to prevent loss during extraction.

### What makes a good split boundary

A good sub-plan boundary is where:

- **A vertical slice of behavior is complete** — the sub-plan cuts through every layer it touches (schema, domain, service, transport, UI) for one narrow piece of
  behavior, and leaves it wired up and observable. This is the primary criterion; a boundary that fails it is wrong even if it satisfies every other bullet.
- A distinct deliverable is produced (a file, a service, a migration, a tested feature)
- There is a natural handoff — the next phase can only begin once this one is complete
- The deliverable leaves the codebase in a state where the relevant test suite can run and pass, providing a verification checkpoint before the next sub-plan
  begins
- Each sub-plan can be implemented end-to-end by a single coding agent in one sitting without needing context from a sibling sub-plan that has not yet run

Sub-plans are executed strictly one at a time by `plan-execute` — never concurrently. Always favor **accuracy of implementation over speed of implementation**.
When in doubt, split finer rather than coarser: more, smaller phases let the test suite run between them and catch regressions before later phases compound
them.

A natural test gate between phases is one of the strongest signals that a split boundary is correct. If a candidate sub-plan ends in a state where tests cannot
meaningfully run (e.g. it leaves the codebase mid-refactor or half-migrated), either move the boundary or merge it with the next sub-plan so the seam falls on a
testable state.

### What NOT to split

- **Never split by layer.** "All models" → "all repositories" → "all controllers" → "wire it up" is a horizontal decomposition and is forbidden. When a slice is
  too big for one sub-plan, cut it by taking a smaller piece of behavior all the way through the stack (one endpoint instead of five, one field instead of the
  whole form), never by removing a layer and deferring it.
- Steps so small they add more overhead than value (e.g. a single line config change does not deserve its own plan)
- Steps that are inseparable because they form a single atomic transaction (e.g. a migration + its seeder that must run together)
- Work that only makes sense when implemented together (splitting just to have more sub-plans adds noise without benefit when execution is sequential)

**Shared groundwork exception:** groundwork that several slices depend on and that genuinely cannot be co-located with the first slice (e.g. a migration three
slices read, or a package install) may become sub-plan `01`. Keep it as small as possible and state in that sub-plan's Context why it could not live inside the
first behavioral slice. Anything that _can_ live inside the first slice must.

**1. Change-audit sub-plan:** create the second-to-last sub-plan before plan-directory cleanup as the change-audit gate. It is blocked by every behavioral
sub-plan and blocks the final fragility-verification sub-plan. It invokes `change-audit` (`~/.agents/skills/change-audit/SKILL.md`) to audit every file changed
on the branch for materially useful simplifications, implement every accepted fix, and confirm all scoped tests pass after those fixes. Use the change-audit
coverage and skip contract from `planning-commons/plan-format.md`: preserve evidence-backed skips and avoid adding speculative tracing requirements.

**2. Fragility-verification sub-plan:** create the final sub-plan before plan-directory cleanup as the fragility-verification gate. It is blocked only by the
change-audit sub-plan and blocks nothing except plan deletion. It loads `fragility-verify-changes` with the `skill` tool, following
`~/.agents/skills/fragility-commons/verification-contract.md`. Carry the requested outcome and acceptance criteria into this sub-plan. If verification finds an
eligible proved issue, remediate it within this sub-plan, run the focused tests, and re-verify until clean. Do not create or request another plan. Stop before
plan deletion only when remediation needs a user decision.

Always create these two dedicated sub-plans in this order. If the master plan omits either gate, add it before presenting the proposed split.

### Producing the split

For each sub-plan, determine:

| Field        | Meaning                                                                                          |
|--------------|--------------------------------------------------------------------------------------------------|
| `sequence`   | Two-digit zero-padded number (01, 02, …) reflecting execution order                              |
| `slug`       | Short kebab-case name describing the deliverable (e.g. `create-user-model`)                      |
| `title`      | Human-readable title                                                                             |
| `blocked_by` | List of sequence numbers that must be complete before this plan can start                        |
| `blocks`     | List of sequence numbers that cannot start until this plan is complete                           |
| `content`    | The subset of the master plan's steps, context, and acceptance criteria that belong to this unit |

**Dependency rules:**

- `blocked_by` and `blocks` must be mirror images: if plan 02 is blocked by 01, then 01 must list 02 in its `blocks`.
- Sequential plans (A must finish before B) must express this via `blocked_by`/`blocks`.
- Plans with no dependencies get empty lists for both fields.
- Do not invent dependencies that are not implied by the plan.

---

## Step 2 — Confirm the proposed split with the user

Before writing any files, present the proposed split to the user via `question`:

---

**Proposed split — N sub-plans**

| #  | File         | Title | Blocked by | Blocks |
|----|--------------|-------|------------|--------|
| 01 | `01-slug.md` | Title | —          | 02, 03 |
| 02 | `02-slug.md` | Title | 01         | 04     |
| …  | …            | …     | …          | …      |

> Does this split look right? Reply with:
>
> - **Yes** to proceed
> - Any corrections (e.g. "merge 03 and 04", "02 should also be blocked by 01", "rename 03 to setup-queue")

Apply any corrections and re-present if changes were requested. Repeat until the user approves.

---

## Step 3 — Write the sub-plan files

Once the user approves, write each sub-plan following the **Sub-plan structure**, **Content-extraction rules**, and **Dependency contract** in
`~/.agents/skills/planning-commons/plan-format.md`. In brief: filename `<sequence>-<slug>.md` written alongside the source plan; a `## Dependencies` header with
mirror-image `**Blocked by:**` / `**Blocks:**` filename lists; the `## Delivery constraints` and `## Plan-file deletion` blocks reproduced verbatim (mandatory,
never pointers); every sub-plan self-contained, with steps copied verbatim from the master plan and the applicable subset of `$PROJECT_STANDARDS` carried into
each sub-plan's Context. Write all files before proceeding to Step 4.

### Required extraction depth

Do not summarize a master-plan step into a shorter instruction. Copy the relevant source text verbatim unless a small edit is needed to make it standalone. A
sub-plan must include every concrete class, method, route, file path, DTO, migration field, enum value, lock key, authorization rule, middleware order, error
response, logging requirement, retry rule, configuration key, test case, documentation update, and acceptance condition owned by its slice.

When an owned master-plan section contains a code example, include that example in the sub-plan. When it defines an API table, schema, or state machine used by
the slice, reproduce the relevant rows and rules. Do not replace details with phrases such as “complete account API,” “add the required models,” “preserve
behavior,” or “update docs.” Those phrases are not executable instructions.

Each behavioral sub-plan must contain these sections in addition to the canonical structure from `plan-format.md`:

- `## Owned master-plan scope`: exact headings and step ranges extracted from the master plan.
- `## Contracts`: relevant API, schema, state, configuration, authorization, and cross-module contracts copied from the master plan.
- `## Failure behavior`: each assigned fragility finding's proof, target behavior, cleanup, logging, and focused test requirements.
- `## Verification`: the exact affected suites, browser or integration tests when required, and scoped PHPStan command.
- `## Documentation`: every assigned durable-document update, including ADR and module-isolation updates when the slice introduces the public surface.

The change-audit and fragility-verification sub-plans include only their terminal-gate work, but must reproduce every applicable final-gate condition from the
master plan. Assign durable documentation to the behavioral slice that introduces the documented surface; never leave all documentation as an implied final
cleanup task.

### Mandatory post-write completeness audit

After writing every sub-plan and before Step 4, re-read the master plan and every emitted sub-plan. Use the coverage matrix to verify all of the following:

1. Every master-plan implementation clause has exactly one owning behavioral sub-plan, or is copied as shared context wherever it is required.
2. Every sub-plan is independently executable without reading the master plan or a sibling plan.
3. Every fragility finding is reproduced in the context, steps, and acceptance criteria of each slice that remediates it.
4. Every new route, model, migration, configuration value, job, middleware, service, and durable documentation update has a named owning sub-plan.
5. Every behavioral sub-plan ends with the precise repository-native tests and scoped static analysis required for its changes.
6. The delivery-constraints, parallel-execution, and plan-file-deletion blocks are copied verbatim from `plan-format.md` into every sub-plan.
7. Dependency headers remain mirror images after any repair.
8. Every Qlty remediation and affected-path scan belongs to its owning behavioral sub-plan, and the final repository-wide scan belongs to the final verification
   sub-plan.

If any check fails, repair the affected sub-plan files, re-read them, and repeat this audit. Do not output the final summary or claim the split is complete
until every check passes.

---

## Step 4 — Final summary

After all files are written, output:

```
## Plan split complete

**Source:** <source plan path>
**Directory:** <plan file directory>
**Sub-plans written:** N

| #  | File       | Title | Blocked by | Blocks |
|----|------------|-------|------------|--------|
| 01 | 01-slug.md | …     | —          | 02     |
…
```

Then ask:

> All sub-plans have been written to `<plan file directory>`. Would you like me to do anything else, such as running `/plan-review` on each sub-plan?

---

## Guidelines

- **Slice vertically, always.** Every sub-plan ships working behavior across the stack. If a proposed sub-plan cannot be described in terms of what someone can
  now do or observe, it is a layer, not a slice — re-cut it.
- **Preserve detail.** The master plan has been carefully written — do not lose implementation specifics when extracting into sub-plans.
- **Prefer more context over less.** If in doubt whether a piece of context belongs in a sub-plan, include it.
- **Favor accuracy over speed.** When choosing between fewer larger sub-plans or more smaller ones, pick the decomposition that maximizes correctness — typically
  more, smaller phases with test gates between them.
- **Require a testable seam between phases.** Each sub-plan should leave the codebase in a state where the test suite can run. Acceptance criteria should describe
  what `vendor/bin/pest --parallel` (or the project's equivalent) is expected to show when the sub-plan is complete.
- **Sequence reflects dependency and execution order.** Sub-plans run one at a time in dependency-respecting order; pick sequence numbers that reflect the order
  an agent should implement them in. Two sub-plans that both depend only on 01 still get distinct sequence numbers (e.g. 02 and 03) and run back-to-back, never
  simultaneously.
- **Slug naming:** use imperative verb phrases — `create-user-model`, `add-queue-worker`, `write-feature-tests`.
- **Never omit acceptance criteria** from a sub-plan. If the master plan has none, derive them from the steps.
- **Never abbreviate an executable plan.** A sub-plan is not a task-list summary. It is a complete handoff for one agent, bounded only by the slice's behavior.
- **Audit your extraction.** The post-write completeness audit is mandatory. A successful file write is not proof that a sub-plan is complete.

---

**Task:** $ARGUMENTS
