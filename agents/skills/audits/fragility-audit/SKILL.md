---
name: fragility-audit
description: Standalone audit of a codebase or supplied path for proven unhandled failure paths, followed by an evidence-based remediation plan.
---

# Fragility audit

Audit the repository root by default, or the file or directory supplied in `$ARGUMENTS`. Review existing and newly changed code equally.

The audit is read-only. Do not edit application code, run tests, commit, or push. Read-only inspection commands are allowed.

Read `~/.agents/skills/fragility-commons/proof-contract.md` before reviewing a failure path. Read `~/.agents/skills/fragility-commons/report-format.md` before
reporting.

## 1. Establish coverage

Inventory every identifiable subsystem within the requested ownership scope. Read `audit-commons/inventory.md` for the inventory and scratchpad contract.

For each subsystem, record its entry points, public interfaces, error-producing dependencies, error boundaries, callers, framework registrations, and tests.
Read code outside the ownership scope when needed to prove a caller, callee, registration, or observed outcome. Do not report findings outside the ownership
scope.

## 2. Run bounded reviews

Use bounded batches of fresh, read-only workers where available. Give each worker one exact, non-overlapping subsystem. Start Step 3's independent retrace
on individual completions when supported. Wait for all reviews before final synthesis and ranking.

Require each worker to trace synchronous throws, rejected async work, typed error results, validation failures, cancellation, transaction and cleanup failures,
event and callback failures, and partial-success paths only when the code proves they exist. Require the proof contract for every candidate.

Workers return every material finding, ranked and concise, or `skip`. Each finding includes its proof chain, current handling, concrete outcome, simplification
assessment, smallest remediation scope, focused tests, severity, confidence, and dependencies. If a result cannot fit, report remaining findings and coverage as
incomplete for continuation.

## 3. Validate and synthesize

Independently retrace every finding. Reject, narrow, or merge findings that are speculative, duplicate another chain, misunderstand intentional behavior, or
lack a concrete outcome. Resume incomplete worker results until all remaining findings and coverage are returned and validated. Record explicit skips and
rejected candidates as completed coverage.

Read `audit-commons/workflow-lenses.md`. Apply each required lens once for every scoped subsystem and record its result as an accepted finding or explicit skip.
A simpler design that removes a proved failure path takes precedence over adding recovery complexity without materially expanding the requested audit scope.

Rank accepted findings by impact, reachability, confidence, blast radius, remediation effort, and dependencies.

## 4. Audit the audit

Use fresh independent passes to check missing subsystem boundaries, framework registrations, duplicate chains, proof gaps, report completeness, and ranking. Add
a distinct inventory row for every proved omission within the established scope and review it before finalizing. Do not expand scope solely because inspection
revealed another subsystem.

## 5. Report and hand off

Build the report required by `~/.agents/skills/fragility-commons/report-format.md`.

Load `feature-planning` with the `skill` tool, then provide the validated report, finding IDs, required behavior, and remediation order. Never invoke OpenCode,
a shell command, or a slash command to run either skill.

The audit is complete only when every scoped subsystem has an accepted finding or explicit skip, every finding meets the proof contract, and the audit-the-audit
pass is clean.
