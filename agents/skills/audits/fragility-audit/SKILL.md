---
name: fragility-audit
description: Audit a codebase or supplied path for proven unhandled failure paths, then create an evidence-based remediation plan. Invoke this through the skill tool, never as an OpenCode command.
---

# Fragility audit

For a standalone audit, audit the repository root by default, or the file or directory supplied in `$ARGUMENTS`. Review existing and newly changed code equally.
When called by a planning or execution workflow, use the change-scoped handoff below instead of the repository-root default.

The default and `--audit-only` modes are read-only. Do not edit application code, run tests, commit, or push. Read-only inspection commands are allowed.
`--verify-changes` is the execution gate: it may remediate proved findings and run the focused tests needed to prove the remediation.

Read `~/.agents/skills/fragility-commons/proof-contract.md` before reviewing a failure path. Read
`~/.agents/skills/fragility-commons/report-format.md` before reporting.

## Modes

- **Default:** perform the audit, load `feature-planning` with the `skill` tool, and create a remediation plan that embeds the report.
- **`--audit-only`:** perform the audit and return the validated report to the calling planning skill. Do not create a plan.
- **`--verify-changes`:** inspect branch changes and directly affected call paths after implementation. Remediate every accepted finding in the
  current execution, run its focused tests, then re-verify until no eligible proved finding remains. Follow
  `~/.agents/skills/fragility-commons/verification-contract.md`.

## Change-scoped handoff

For planning or verification, identify the requested outcome, acceptance criteria, planned or implemented behavior changes, affected paths or symbols, and call paths
needed to trace them. Use the plan and code to resolve missing details; if the boundary remains unclear, ask the caller or user before auditing. Never default this
handoff to the repository root. Apply the relevance gate in `fragility-commons/proof-contract.md` in addition to proving each failure chain. The inspection boundary
may include callers and dependencies without making their unrelated failures remediation candidates.

## 1. Establish coverage

For standalone audits, inventory every identifiable subsystem within the requested ownership scope. For a change-scoped handoff, inventory only the affected behavior
and call paths needed to prove eligible failure chains. Read `audit-commons/inventory.md` for the inventory and scratchpad contract.

For each subsystem, record its entry points, public interfaces, error-producing dependencies, error boundaries, callers, framework registrations, and tests.
Read code outside the ownership scope when needed to prove a caller, callee, registration, or observed outcome. Do not report findings outside the ownership scope.

## 2. Run bounded reviews

Use fresh, read-only workers where available. Give each worker one exact, non-overlapping subsystem.

Require each worker to trace synchronous throws, rejected async work, typed error results, validation failures, cancellation, transaction and cleanup failures,
event and callback failures, and partial-success paths only when the code proves they exist. Require the proof contract for every candidate.

Workers return at most two findings or `skip`. Each finding includes its proof chain, current handling, concrete outcome, simplification assessment,
smallest remediation scope, focused tests, severity, confidence, and dependencies.

## 3. Validate and synthesize

Independently retrace every finding. Reject, narrow, or merge findings that are speculative, duplicate another chain, misunderstand intentional behavior, or lack a
concrete outcome. Record explicit skips and rejected candidates as completed coverage.

Read `audit-commons/workflow-lenses.md`. Apply each required lens once for every scoped subsystem and record its result as an accepted finding or explicit skip. For
change-scoped handoffs, apply the lenses to the requested behavior and eligible failure paths, not general improvements to surrounding code. A simpler design that
removes a proved failure path takes precedence over adding recovery complexity without materially expanding the change.

Rank accepted findings by impact, reachability, confidence, blast radius, remediation effort, and dependencies.

## 4. Audit the audit

Use fresh independent passes to check missing subsystem boundaries, framework registrations, duplicate chains, proof gaps, report completeness, and ranking.
Add a distinct inventory row for every proved omission within the established scope and review it before finalizing. Do not expand scope solely because inspection
revealed another subsystem.

## 5. Report and hand off

Build the report required by `~/.agents/skills/fragility-commons/report-format.md`.

For `--audit-only`, return that report to the caller. For `--verify-changes`, stop cleanly when no findings remain. When validation finds an accepted finding, remediate
it in the current execution, run the required focused tests, and repeat validation. Do not create, request, or hand off to a new plan; do not invoke `feature-planning`,
`plan-review`, `plan-resync`, or `plan-split`. If a finding cannot be remediated without a user decision, stop and ask that decision directly, retaining the current plan
directory. For the default mode, load `feature-planning` with the `skill` tool, then provide the validated report, finding IDs, required behavior, and remediation order.
Never invoke OpenCode, a shell command, or a slash command to run either skill.

The audit is complete only when every scoped subsystem has an accepted finding or explicit skip, every finding meets the proof contract, and the
audit-the-audit pass is clean.
