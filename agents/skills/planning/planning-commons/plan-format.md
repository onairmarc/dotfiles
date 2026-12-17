# Plan and Sub-plan Format

The canonical structure of the artifacts the planning pipeline produces and consumes:

- **`feature-planning`** emits a **master plan** (`plan.md`) per the _Master plan structure_ below.
- **`plan-split`** decomposes a master plan into **sub-plan files** per the _Sub-plan structure_ below, carrying the _Dependency contract_.
- **`plan-execute`** parses those sub-plans per the _Dependency contract_ and runs them.

These are the load-bearing cross-skill assumptions. A change to any of them must be made here, in one place, and honored by every skill above — an edit to the
sub-plan Dependency contract that only lands in `plan-split` silently breaks `plan-execute`'s parser.

The `## Delivery constraints` block below is **reproduced verbatim into every emitted plan and sub-plan** so the implementing agent is bound by it from the plan
alone. Keep the three constraints identical across both templates.

---

## The Delivery constraints block (reproduce verbatim in plan.md and every sub-plan)

```markdown
## Delivery constraints

Reproduce these verbatim — they bind the implementing agent:

- **Vertical slice.** This unit of work cuts through every layer it touches — schema, domain, service, transport, UI — and ends with that behavior wired up and
  observable. Nothing is left registered, injected, or created but uncalled, and wiring is never deferred to a later unit.
- **In place, on the current branch — unless it is main.** Before the first change, run `git rev-parse --abbrev-ref HEAD` to read the branch actually checked out; never
  assume from memory or from this document. If it is not the repository's main branch, work in place on it. If it is main, run `git checkout -b <descriptive-branch-name>`
  first and work on that new branch. Either way, do not switch to an existing branch, merge, or use a git worktree.
- **Repository-native verification.** Use the project's own test framework and runner command (substitute the real one, e.g.
  `vendor/bin/pest --parallel`) with its existing test directories, base classes, and factories. Run the suite scoped to the module (s) this unit touched — never the
  whole-repo suite; run each touched module's suite separately when the work spans several — and keep the runner's parallel flag. Do not write throwaway driver scripts,
  scratch runners, sandbox projects, or bespoke assertion helpers.
```

Fill in the real runner command, discovered from the plan or the repository — never leave it as a placeholder, and never replace this block with a pointer to
`delivery-constraints/SKILL.md`; the artifact must bind the agent on its own.

---

## Master plan structure (`feature-planning`)

Written to `$PLAN_DIR/<kebab-case-feature-name>/plan.md` (create the directory if needed).

```markdown
# <Feature Name> — Implementation Plan

## Goal

One paragraph: what problem this solves and what success looks like.

## Fragility audit report

Required when the plan changes executable behavior. Place this section immediately after `## Goal`. Include the validated findings, explicit skips, rejected
speculative candidates, simplification assessments, and remediation order. If the plan changes no executable behavior, state that and explain why no fragility audit
applies.

## Out of scope

Explicit list of things this plan does NOT cover. If nothing is out of scope, say so.

## Affected components

Table: Component / Module | Change type (New / Modified / Deleted) | Summary of change

## Delivery constraints

<Reproduce the Delivery constraints block above verbatim, with the project's real runner command filled in.>

## Architecture

### <Sub-section per significant design decision>

Describe the design. For cross-boundary changes, include the message/event/API flow. Name the concrete classes, interfaces, files, and methods involved. If a new package
or service is created, list its directory structure. When a decision here is cross-cutting or architectural — an approach chosen over real alternatives, a boundary drawn,
a trade-off accepted — list an ADR for it under **Documentation updates** so the reasoning survives the plan's deletion.

## Implementation steps

Organized as **vertical slices**. Group the steps under one `### Slice N — <behavior delivered>` heading per slice, ordered so each slice ships working behavior. Under
each slice heading, state in one line what is observable when the slice is done, then give the ordered steps.

If shared groundwork genuinely cannot live inside the first slice (e.g. a migration three slices read), it may lead as
`### Slice 0 — <groundwork>` with an explicit sentence explaining why it cannot be co-located with Slice 1.

Each step must be:

- Specific enough to settle material behavior, safety, scope, and implementation decisions; routine local choices follow repository conventions
- Scoped to one logical unit of work (one class, one migration, one endpoint)
- Explicit about file paths

The **third-to-last step** of every plan must run a change-audit pass on the branch. Load the `change-audit` skill with the `skill` tool
(`~/.agents/skills/change-audit/SKILL.md`) to audit every file changed on the branch for materially useful simplifications and implement accepted fixes.
Account for each changed file and allow an evidence-backed skip when no material candidate exists. Require full impact tracing for accepted edits, not speculative
recursive tracing to justify a no-finding review; applicable repository instructions still govern.
This step runs after all behavioral slices are complete and all tests pass. State it explicitly, e.g.: "Load `change-audit` with the `skill` tool. Audit all changed
files on this branch for data-structure, state-representation, and control-flow simplifications, implement the accepted fixes, and ensure all tests pass."

The **second-to-last step** of every plan must load `fragility-verify-changes` with the `skill` tool after `change-audit`. Follow
`~/.agents/skills/fragility-commons/verification-contract.md`. Never invoke the skill as an OpenCode, shell, or slash command. If it finds an eligible proved issue,
remediate it in the current verification sub-plan, run the focused tests, and re-verify until clean. Do not create or request another remediation plan.

When the plan's Pre-flight found an already-installed, already-configured Qlty CLI, each behavioral slice that owns a baseline smell must run
`qlty smells <affected paths>` after its repository-native tests. The final verification step must also run `qlty smells --all` from the repository root, compare
the result with the baseline, and remediate every assigned baseline smell. Do not include a Qlty step when the prerequisites were unavailable.

The **final step** of every plan must hand plan-directory deletion to the agent running `plan-execute`, because plans are throwaway scaffolding (see
`## Plan lifecycle`). State it explicitly, e.g.: "After every sub-plan succeeds, the agent running `plan-execute` deletes the `<$PLAN_DIR>/<feature>/` plan directory
— the feature is implemented and its durable docs now live in their real home; the plan must not be committed as a lingering artifact."

## Configuration

List every new config key. For each: key name and location; type and valid range; default value; whether it is hot-reloadable (if applicable); why it needs to be
configurable (if not obvious). If there is no new configuration, say so explicitly.

## Migration

If a database migration is required: list the new/changed tables and columns; note any data backfill logic; confirm the migration is included in the implementation steps.
If no migration is required, say so explicitly.

## Tests

Name the project's test framework and the exact runner command up front. Every test below uses that tooling and lives in the project's existing test directories — no
bespoke harness, scratch script, or standalone sandbox. For each slice: what is being tested (unit, integration, or end-to-end); which test project or directory, and
which existing base class / factory / fixture it builds on; key scenarios (happy path + at least one failure/edge case per logical unit); the runner command that must
pass before the next slice starts. If the repository has no test tooling, say so explicitly and state how each slice is verified with what does exist instead.

When Qlty was available during Pre-flight, list its assigned baseline smells alongside the owning slice's tests, including the exact affected-path command and the
required final repository-wide `qlty smells --all` scan. Otherwise, state that Qlty was unavailable and no Qlty verification is included.

## Documentation updates

List every doc that must be updated:

- CLAUDE.md / AGENTS.md (if architecture, project structure, or policies change)
- Developer docs (if implementation details change)
- User-facing docs (if user-facing behavior changes)
- Package or module READMEs (for new or significantly changed components)
- An **ADR** (Architecture Decision Record), when this plan settles a cross-cutting or architectural decision worth preserving — an approach chosen over alternatives, a
  boundary drawn, a trade-off accepted. Record it as a durable, numbered document at
  `docs/decisions/NNNN-<slug>.md` (or the owning module's `docs/decisions/` when the decision is module-scoped), capturing the question, the options weighed, the
  decision, and its consequences. The plan is deleted; the ADR is the surviving record of _why_ the code looks the way it does. If the project documents its own ADR
  convention (Documentation policy / glossary), follow it.

Durable docs land in their real home (standards, root README/AGENTS, glossary, an ADR under `docs/decisions/`, or the module's own AGENTS/README). Never point shipped
docs or code at this plan file — the plan is deleted once implemented.

## Plan validation

**Status:** Pending final review.

Before `plan-split` may extract this plan, the skill that last creates, reviews, or resyncs it replaces this line with:

`**Status:** Validated by <feature-planning | plan-review | plan-resync>; workflow lenses and planning review are complete.`

The marker prevents `plan-split` from repeating completed review work. A missing or pending marker requires one `plan-review` run before splitting.

## Plan lifecycle

This plan is **throwaway scaffolding**, not durable documentation. Once every sub-plan succeeds and its durable docs land, the agent running `plan-execute` deletes the
entire `<$PLAN_DIR>/<feature>/` directory (this `plan.md` and any split sub-plans) in the same change. Preserve all plan artifacts until then; do not delete, move,
rename, stage for deletion, or restore them. A missing or staged-deleted plan directory at commit time is intentional and must not be restored. If the repository
documents its own planning lifecycle (e.g. `docs/_planning/README.md`), that document governs.
```

---

## Sub-plan structure (`plan-split`)

**Filename:** `<sequence>-<slug>.md`, where `sequence` is a two-digit zero-padded number (01, 02, …) reflecting execution order and `slug` is a short imperative
kebab-case name (`create-user-model`). **Location:** the same directory as the source `plan.md`, written alongside it.

```markdown
# <Title>

## Dependencies

**Blocked by:** <comma-separated list of plan filenames, or "none">

**Blocks:** <comma-separated list of plan filenames, or "none">

---

## Context

<One paragraph: why this unit of work exists, what it produces, how it fits the overall feature. Include any constraints or decisions from the master plan relevant to
this sub-plan only. For fragility work, include the finding IDs, proved failure chain, required handling behavior, selected simplification, and focused tests. State in
one line what behavior is observable once this slice is complete. If this is a shared-groundwork sub-plan, state why the groundwork could not live inside the first
behavioral slice.>

---

## Delivery constraints

<Reproduce the Delivery constraints block above verbatim, with the project's real runner command filled in. Mandatory in every sub-plan.>

---

## Parallel execution

Use parallel agents within this sub-plan when work can be partitioned without overlapping edits. Assign clear ownership, coordinate shared files in the
current working tree, integrate and review their results, and run this sub-plan's verification before proceeding. Never run different sub-plans concurrently
or use worktrees.

---

## Plan-file deletion

Preserve this plan directory throughout your work. Do not delete, move, rename, stage for deletion, or restore a plan file or sub-plan file. Only the agent running
`plan-execute` may delete the consumed plan directory after every sub-plan succeeds and the repository's planning-lifecycle policy permits deletion.

---

## Steps

<The ordered implementation steps from the master plan that belong to this sub-plan. Keep them verbatim or lightly edited to stand alone — do not summarize or lose
detail. Each step actionable without referring back to the master plan.>

---

## Acceptance Criteria

<The acceptance criteria from the master plan that apply to this sub-plan's deliverable. Reproduce only the subset this sub-plan is responsible for. Never omit acceptance
criteria; if the master plan has none, derive them from the steps. Include Qlty baseline-smell removal and its affected-path scan when this sub-plan owns Qlty work.>
```

### Content-extraction rules

- Copy relevant steps **verbatim** from the master plan — do not paraphrase or shorten implementation detail.
- If a master-plan step spans multiple sub-plans, split the step text so each sub-plan contains only its portion.
- Every sub-plan is **self-contained**: an agent reading only that file and the codebase can implement it without any other sub-plan or the master plan. Reproduce
  shared context (schema decisions, API contracts, naming conventions) in every sub-plan that needs it — never "see plan 01 for details".
- **Project standards & policies carry into every sub-plan.** Reproduce the subset of `$PROJECT_STANDARDS` (see [`paths.md`](paths.md)) that applies to each
  sub-plan's work in that sub-plan's Context — do not point back to the master plan.
- **Plan-file deletion.** Reproduce the `## Plan-file deletion` block verbatim in every sub-plan. Preserve all plan artifacts until every sub-plan succeeds; only
  the agent running `plan-execute` can delete the consumed directory.
- **Parallel execution.** Reproduce the `## Parallel execution` block verbatim in every sub-plan. The orchestrator assigns parallel work when it can be safely
  partitioned; individual coding agents do not dispatch their own agents.
- **Fragility context.** When a slice resolves a fragility finding, reproduce the applicable requirements from
  `~/.agents/skills/fragility-commons/subplan-contract.md`. Never replace them with a pointer to the master plan.

---

## Dependency contract (`plan-split` emits ⇄ `plan-execute` parses)

This is the exact, machine-readable contract binding the two skills. Both sides must agree byte-for-byte.

- **Files.** Sub-plans are `<sequence>-<slug>.md` written as siblings of the master `plan.md`. `plan-execute` lists `*.md` in the directory and **excludes
  `plan.md`** — that is the master plan, never a sub-plan, and is never read or executed.
- **Dependency header.** Each sub-plan carries a `## Dependencies` section with two lines: `**Blocked by:**` and `**Blocks:**`, each a comma-separated list of
  sub-plan **filenames** or the literal `none`.
- **Mirror invariant.** `blocked_by` and `blocks` are mirror images: if `02` is blocked by `01`, then `01` must list `02` in its `blocks`. Plans with no
  dependencies get `none` for both. Do not invent dependencies the master plan does not imply.
- **Identity fields `plan-execute` reads per file:** `file` (filename), `sequence` (the numeric prefix), `title` (the H1 heading), `blocked_by`, `blocks`, and the
  full file content for implementation context.
- **Ordering.** `plan-execute` topologically sorts the graph and implements sub-plans one at a time in `sequence` (numeric-prefix) order. A cycle is a hard error.
  Two sub-plans that both depend only on `01` still get distinct sequence numbers and run back-to-back.
