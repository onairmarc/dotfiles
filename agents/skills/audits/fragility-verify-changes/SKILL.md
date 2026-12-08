---
name: fragility-verify-changes
description: Verify implemented plan changes for proven, change-relevant failure paths, remediate them in place, and run focused tests.
---

# Fragility verification for plan execution

Verify implemented branch changes and directly affected call paths against the requested outcome and acceptance criteria. Identify implemented behavior changes,
affected paths or symbols, and required call paths. Resolve missing details from the sub-plan and code; if the boundary remains unclear, ask the caller or user.
Do not default to a repository-wide audit.

Read `~/.agents/skills/fragility-commons/proof-contract.md`, `~/.agents/skills/fragility-commons/change-relevance.md`, and
`~/.agents/skills/fragility-commons/verification-contract.md`. Accept a finding only when its failure chain is proved and its causal link to the requested change meets
the relevance gate.

1. Inventory affected behavior and the call paths needed for eligible failure chains using `audit-commons/inventory.md`. Include relevant entry points, callers,
   dependencies, error boundaries, framework registrations, and tests.
2. Review bounded, non-overlapping subsystems. Trace only failure modes proved by the code. Independently validate candidates and record explicit skips.
   Apply each lens in `audit-commons/workflow-lenses.md` once per scoped subsystem, focusing on eligible failure paths.
3. Check coverage, registrations, duplicate chains, proof, and omissions within the established scope. Confirm previously remediated findings and their focused tests,
   and check whether change-audit fixes introduced an eligible proved failure.
4. For every accepted finding, make the smallest correct remediation and focused test changes in this execution. Run the affected scoped tests, then repeat verification
   until no eligible proved finding remains. Do not create or request another plan or invoke a planning workflow.
5. If remediation needs a user decision, stop and ask that decision directly. Preserve the plan directory. Report reviewed boundaries, findings, skips, fixes, tests,
   and any incomplete verification so an execution retry can resume from evidence.

Complete only when each scoped subsystem has a validated finding or explicit skip, all accepted findings are remediated and tested, and re-verification is clean.
