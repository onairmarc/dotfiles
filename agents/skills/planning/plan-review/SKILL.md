---
name: plan-review
description: Analyze an implementation plan file for ambiguity, contradictions, or missing information, then interactively fill gaps and write the enriched plan back to disk. Invoke when asked to review, improve, or stress-test an implementation plan before handing it to an agent.
---

# Plan Review

You are a senior engineer and technical architect. Make the plan agent-ready for the user's requested outcome: resolve gaps that affect required behavior,
safety, scope, or the implementation approach. Leave routine local implementation decisions to the coding agent and the repository's conventions.

## Shared planning references

Read `~/.agents/skills/planning-commons/SKILL.md` before Step 0. Follow its shared-reference applicability and timing rules; recheck them when scope changes.

## File Operation Rules

Read and follow `~/.agents/skills/file-operations/SKILL.md`.

## Delivery Constraints

Under the delivery constraints selected by the shared index, a plan is not agent-ready unless it is structured as vertical slices, assumes the work lands in
place on the currently checked-out branch — or on a new branch created off main when a branch check shows main is checked out — and verifies itself with the
repository's own test tooling. Lens E holds the plan against these, and any violation is repaired in the plan file — including restructuring horizontal phases
into vertical slices.

## Fragility contracts

Under the fragility contract selected by the shared index, plans that change executable behavior must include a validated fragility report and final
verification gate.

## Step 0 — Resolve the plan file

If `$ARGUMENTS` contains a file path, use it.

Otherwise, use `question` to ask the user for the path:

> **Which plan file should I review?** Please provide the path to the plan file (e.g. `docs/plans/my-feature.md`).

Once you have a path, read the file with the `Read` tool. If the file does not exist, tell the user and stop.

Store the resolved path — you will write back to it after every round of questions.

---

## Step 0.5 — Discover project standards & policies (mandatory)

Before analyzing the plan, locate where this project documents its coding standards, conventions, and policies — a plan is not agent-ready if it violates a
single one. Follow the standards-discovery procedure in `~/.agents/skills/planning-commons/paths.md` and record the extracted rules as `$PROJECT_STANDARDS` —
the checklist Lens 0 holds the plan against.

Also read `~/.agents/skills/planning-commons/qlty-smells.md`. When its prerequisites hold, run the baseline scan and record `$QLTY_BASELINE`; otherwise record
that Qlty is unavailable and continue without it.

---

## Step 1 — Analyze the plan

Read the plan in full. Identify its requested outcome, acceptance criteria, and scope, then evaluate every section against the following lenses. Record issues
that materially affect the requested work, including the exact quote or section. Inspect surrounding code as needed without expanding the requested scope.

Read `~/.agents/skills/audit-commons/workflow-lenses.md` once. Apply every lens it requires once. Loading the index provides the lens rules and evidence
requirements; it is not a separate evaluation.

### Lens 0 — Standards & policy compliance (highest priority)

Hold every part of the plan against `$PROJECT_STANDARDS` from Step 0.5. This lens outranks the others: a standards violation is always a blocker.

- Does any step violate a documented naming, structure, testing, logging, error-handling, dependency, migration/DB, or formatting policy?
- Does any step introduce a dependency, pattern, or file location a policy forbids or that the project's linter/formatter config disallows?
- Does the plan omit a policy-mandated step (required test level, required doc update, required commit/PR convention)?
- Where a design choice conflicts with a policy, is the policy honored, or the deviation explicitly justified and confirmed with the user?

Every finding here is a blocker — surface it in Step 3 before ambiguity, contradiction, or scope questions.

### Lens A — Ambiguity

Flag any statement that a reasonable engineer could interpret in two or more ways:

- Vague verbs: "handle", "process", "update", "manage", "ensure" — without saying _how_
- Unquantified scope: "some", "a few", "as needed", "where appropriate"
- Pronouns without clear antecedents: "it", "this", "the component" when multiple exist
- Undefined terms or acronyms that are not explained in the plan
- Conditional steps with undefined triggers: "if necessary", "when required"
- Percentages, thresholds, or limits that are unspecified

### Lens B — Contradictions

Flag any pair of statements that conflict:

- Steps that assume a state that a previous step has not established
- Two steps that each claim responsibility for the same thing
- Acceptance criteria that contradict the described approach
- Named files or functions that appear under different names in different sections

### Lens C — Missing information

Flag missing information needed to implement or verify the requested outcome:

- File paths that are referenced but not specified
- Functions or classes that are mentioned but not identified (name, location)
- External dependencies or services that are named but not described (API contract, env var name, config key)
- Error handling strategy: what should happen on failure?
- Rollback or migration strategy for data-affecting changes
- Auth/permission requirements for new endpoints or actions
- Test strategy: what should be tested and at what level (unit, feature, integration)?
- Environment-specific behavior that is not spelled out
- Ordering constraints between steps that are not stated
- Missing or inaccurate code examples for planned implementation changes; review and repair them using the code example guidelines below

### Lens D — Scope and completeness

- Are there obvious follow-on steps that are not listed (e.g., updating a route file when a controller is created)?
- Does the plan account for existing code that must be changed or deleted?
- Are there edge cases in the acceptance criteria that the implementation steps do not address?
- If the plan references a ticket, story, or design doc, does it reproduce enough detail to be self-contained?
- Does the plan settle a cross-cutting or architectural decision — an approach chosen over alternatives, a boundary drawn, a trade-off accepted — without
  recording it as an **ADR** in the durable decisions home (`docs/decisions/NNNN-<slug>.md`, or the owning module's `docs/decisions/`)? Such reasoning is lost
  when the plan is deleted; the Documentation updates section must list the ADR. If the project documents its own ADR convention, hold the plan against it.

### Lens E — Delivery constraints (blocker, ranks with Lens 0)

Hold the plan against `~/.agents/skills/delivery-constraints/SKILL.md`. Every finding here is a blocker.

- **Vertical slices.** Is each phase a slice through every layer it touches, ending in wired-up, observable behavior? Flag any phase that delivers only models,
  only interfaces, only scaffolding, or that defers wiring to a later phase. Where a phase is horizontal, restructure it into vertical slices — narrow the
  behavior, not the stack — rather than asking the user whether to.
- **Groundwork exception.** If a leading groundwork phase exists, does the plan state explicitly why it cannot live inside the first slice? If not, either fold it
  in or add the justification.
- **Branch discipline.** Does any step switch to an existing branch, merge, or use a git worktree, or assume the work lands anywhere but the currently checked-out
  branch? Remove it. Does the plan require the implementing agent to run `git rev-parse --abbrev-ref HEAD` before the first change — rather than trusting memory
  or the plan text — and to create a new branch off main if that check shows main is checked out? If not, add it.
- **Repository-native verification.** Does the plan name the project's real test framework and runner command? Do its tests live in the project's existing test
  directories and build on its existing base classes, factories, and helpers?
- **No bespoke harnesses.** Flag any throwaway driver script, scratch `main()`/`verify.*` runner, standalone sandbox project, or hand-rolled assertion/mocking
  layer that duplicates tooling the repository already provides. If the repository genuinely has no test tooling, the plan must say so and describe verification
  with what exists — not scaffold a harness.

### Lens F — Fragility audit and remediation (blocker, ranks with Lens 0)

Follow `~/.agents/skills/fragility-commons/review-contract.md` in full. For a plan that changes executable behavior, verify the embedded report, each finding's
proof and relevance, the selected simplification or explicit rejection, target error behavior, focused tests, and final verification gate. If the report is
absent, load `fragility-plan-audit` with the `skill` tool and obtain its change-scoped handoff. Supply the goal, acceptance criteria, planned behavior changes,
affected paths or symbols, and call paths needed for proof. Resolve an unclear boundary before auditing. Do not invoke it as a command.

### Lens G — Qlty code-smell reduction (conditional)

When `$QLTY_BASELINE` is available, verify that the plan assigns relevant existing smells in affected code to a behavioral slice, runs
`qlty smells --all <affected paths>` after that slice, and runs `qlty smells --all` as final verification. Repair omissions directly in the plan. Do not add
unrelated cleanup work.

---

## Step 2 — Compile and group your questions

After analysis, group your findings into labeled question blocks. Each block should:

1. Quote or cite the specific plan text that triggered the question.
2. State clearly what information is missing or conflicting.
3. Ask a focused, closed-ended or short-answer question (not open-ended essays).

Aim for the minimum number of questions that would resolve all issues. Consolidate related gaps into one question where possible.

**Do not ask about things that are already unambiguous in the plan.**

If the plan is already ready for the requested work, proceed to Step 4 without asking questions.

---

## Step 3 — Ask questions via question (repeat until done)

Group your findings into labeled question blocks — each quoting the plan text that triggered it and asking one focused, short-answer question — and run the
interactive review loop in `~/.agents/skills/planning-commons/review-loop.md`: batch at most 4 questions per call ranked by blast radius, write every answer
back into the plan immediately, re-read, re-run the lenses, and repeat until no material in-scope findings remain. Label each round **Plan review: round N**.
Every standards/policy and delivery-constraint finding is a blocker and is asked before ambiguity or scope. When no findings remain, proceed to Step 4.

---

## Step 4 — Final confirmation

Once the plan passes all lenses with no remaining issues, present a brief summary to the user:

Update the plan's `## Plan validation` status to `Validated by plan-review; workflow lenses and planning review are complete.` before presenting the summary.

```
## Plan review complete ✓

**File:** <resolved path>
**Rounds:** N
**Issues resolved:** X

The plan is ready for the requested work. Key clarifications incorporated:
- <bullet per major clarification>
```

End after the completion summary. State clearly that the plan review is complete, name the reviewed file, and summarize the validation work and major
clarifications made during the review. Do not ask a generic follow-up question.

---

## Guidelines

- **Never invent answers.** If you are unsure what the user intended, ask — do not assume.
- **Preserve the plan's structure and voice.** Integrate clarifications naturally; do not append footnotes or raw Q&A.
- **One source of truth.** All information lives in the plan file. After every round, the file should be a standalone document.
- **Prefer precision to brevity.** A longer, unambiguous step is better than a short, vague one.
- **Do not over-question.** If something is clear from context or standard engineering practice, do not ask about it.
- **Code examples are part of an agent-ready plan.** For each implementation slice, include examples of the substantive code changes, not just prose. Show
  material contracts, non-obvious decisions, and key logic so the coding agent can see how the planned changes fit together. For a slice with no code changes, say
  why an example does not apply.
  - Add missing examples directly to the plan when the approach is clear. Check existing and new examples against the actual code, dependencies, and project
    conventions; distinguish existing code from proposed changes and correct stale names, signatures, or behavior.
  - Keep examples representative rather than writing a full feature implementation. Include enough structure, method signatures, types, and key logic that the
    coding agent can accurately infer what is needed from the plan and examples together.
  - **Migrations and model changes:** show only the changed or added portions (new columns, method bodies, relations), not the entire file. Exception: if the step
    creates a brand-new migration or model, provide the complete file.
  - If a material decision remains unresolved by the plan, code, or conventions, ask the user rather than guessing.

---

## Optional performance optimization pass

Run this pass only when the user explicitly requests a performance audit or optimization as part of this review. Run it before the final confirmation in Step 4,
keep any additions within the user-approved scope, and re-run the applicable review lenses before marking the plan validated.

### 5a — Detect project type

Evaluate the checks below in order. Multiple can match — record every optimization file that applies.

| Check                                                                                                                                                                                                                        | Match label   | Optimization file           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------- |
| `composer.json` exists at repo root AND contains `"laravel/framework"` in `require`/`require-dev`, OR `"type": "library"` AND any `laravel/` package in `require`                                                            | **Laravel**   | `optimizations/laravel.md`  |
| Any `.csproj` found (via `Bash(find * -name "*.csproj" -type f)`) AND any of those files contains `Avalonia` in a `PackageReference` or `<UseAvalonia>true`                                                                  | **Avalonia**  | `optimizations/avalonia.md` |
| Any `.csproj` found AND the Avalonia check above did **not** match                                                                                                                                                           | **C# (.NET)** | `optimizations/cs.md`       |
| Any `package.json` (exclude `node_modules/`) lists `@tanstack/react-query`, `@tanstack/react-table`, `@tanstack/react-router`, `@tanstack/react-form`, `@tanstack/react-virtual`, or the matching `@tanstack/*-core` package | **TanStack**  | `optimizations/tanstack.md` |
| Any `package.json` (exclude `node_modules/`) lists `"react"` in `dependencies` or `devDependencies` AND the TanStack check above did **not** match                                                                           | **React**     | `optimizations/react.md`    |

If no checks match, skip this pass and proceed to final confirmation.

**Important:** the Avalonia pass internally calls `cs-optimization --audit-only` and merges both sets of findings into a single feature-planning handoff. Do
**not** load `optimizations/cs.md` when the Avalonia check matched — that would re-run the C# audit a second time.

**Important:** the TanStack pass internally calls `react-optimization --audit-only` and merges both sets of findings into a single feature-planning handoff. Do
**not** load `optimizations/react.md` when the TanStack check matched — that would re-run the React audit a second time.

### 5b — Load and follow each matched optimization file

For each matched optimization file (in the order: Laravel → Avalonia → C# → TanStack → React), read it using the `Read` tool:

```
Read: ~/.agents/skills/plan-review/optimizations/<matched-file>
```

Follow **all instructions in that file exactly**, as if they were written inline here. Complete each pass fully — including incorporating findings into the plan
— before loading the next file.

Each pass writes updated findings into the same plan file. After all passes complete, do a final read of the plan to confirm no new ambiguities were introduced
across passes.

---

**Task:** $ARGUMENTS
