---
name: fragility-plan-audit
description: Read-only fragility audit for a proposed change, returning proven and change-relevant findings to the calling planning workflow.
---

# Fragility audit for planning

Audit only the requested change and return a validated report to the calling planning workflow. Do not create a plan, edit application code, run tests, commit,
or push. Read-only inspection commands are allowed.

Identify the requested outcome, acceptance criteria, proposed behavior changes, affected paths or symbols, and call paths needed to prove failures. Resolve
missing details from the plan and code; if the boundary remains unclear, ask the caller or user before auditing. Do not default to the repository root.

Read `~/.agents/skills/fragility-commons/proof-contract.md` and `~/.agents/skills/fragility-commons/change-relevance.md`. Apply both the failure proof and the
change relevance gate. Record the specific causal link for every accepted finding.

## Review and validate

1. Inventory the affected behavior and call paths needed to prove eligible failure chains using `audit-commons/inventory.md`. Record relevant entry points,
   interfaces, dependencies, error boundaries, callers, framework registrations, and tests. Read outside the boundary when needed for proof, not for unrelated
   findings.
2. Review bounded, non-overlapping subsystems. Use fresh read-only workers where available. Trace failure modes only where the code proves they exist, including
   throws, rejections, error results, cancellation, cleanup, callbacks, and partial success. Each worker returns every material finding, ranked and concise, or an
   explicit skip. If a result cannot fit, report remaining findings and coverage as incomplete for continuation.
3. Independently retrace each candidate as results arrive where supported. Finish all reviews before ranking. Reject speculative, duplicate, intentional,
   irrelevant, or incomplete chains. Resume incomplete worker results until all remaining findings and coverage are returned and validated. Record accepted
   findings and evidence-backed skips. Apply each lens in `audit-commons/workflow-lenses.md` once per scoped subsystem to eligible failure paths, not general
   improvements.
4. Check coverage, registrations, duplicate chains, proof, report completeness, and ranking. Review every proved omission within the established scope; do not
   expand scope because inspection revealed another subsystem.
5. Build the report in `~/.agents/skills/fragility-commons/report-format.md` and return it to the caller. Include each finding's proof, causal relevance, smallest
   remediation, simplification assessment, focused tests, severity, confidence, and dependencies.

Complete the audit when every scoped subsystem has a finding or explicit skip, every accepted finding satisfies both gates, and the coverage check is clean.
