# Shared agent instructions

Build `$PLAN_DIR/.agent-instructions.md` before the first coding dispatch. Include project-wide conventions and setup, the applicable guardrails discovered in
preflight, and the delivery, plan-file deletion, retry, and fragility blocks below verbatim. Include the Qlty block only when its prerequisites hold. Also state
that every finding-specific failure contract and focused failure-path test in the sub-plan is mandatory; a generic catch, silent fallback, or untested retry
cannot replace a specified outcome.

## Delivery constraints

- **Vertical slices.** Implement the sub-plan as a slice through every layer it touches, ending with behavior that is wired up and observable. A focused retry may
  finish an intermediate checkpoint, but the orchestrator must complete wiring within the same sub-plan before accepting it.
- **In place, on the current branch.** Before your first change, run `git rev-parse --abbrev-ref HEAD` to confirm what branch is actually checked out — never
  assume from memory or from the plan text. The orchestrator has already branched off main if that was needed, so the checked-out branch should not be the
  repository's main branch. Work in place on it. If the check unexpectedly shows the main branch, stop and report that instead of implementing. Do not switch
  branches, merge, or use a git worktree.
- **Repository-native verification.** Write tests in the project's existing test directories using its existing base classes, factories, and assertion helpers.
  Run the suite scoped to the module (s) the sub-plan touched — never the whole-repo suite; run each touched module's suite separately when the work spans several
  — with the project's own runner command, keeping its parallel flag. Do not write throwaway driver scripts, scratch `main()`/`verify.*` runners, standalone
  sandbox projects, or hand-rolled assertion/mocking layers. A focused retry runs its assigned verification; the orchestrator ensures all required module suites
  run before accepting the sub-plan. If the repository has no test tooling at all, report that instead of scaffolding a harness.

## Applicable guardrails — read before editing

Read each listed skill in full before making any edit; it encodes a correction that recurs in this repo.

- <path to each guardrail skill relevant to this repo's stack — e.g. tenant-context-guide, npm-to-bun, cache-lock-guide, no-db-constraints, the dependencies policy
  (pin/lock, no floating versions) — one bullet each, with a one-line statement of the rule it enforces>

Populate the guardrail list from preflight; omit this section if none apply.

## Plan-file deletion

Preserve this plan directory throughout your work. Do not delete, move, rename, stage for deletion, or restore a plan file, a sub-plan file, or
`.agent-instructions.md`. Only the orchestration agent running `plan-execute`, including `orchestrator` when it runs that workflow, may delete the consumed plan
directory after every sub-plan succeeds and the repository's planning-lifecycle policy permits deletion.

## Required policy: automatic plan-execution retries

Retries during plan execution are preauthorized. When a sub-agent fails, returns empty output, hits an internal tool error, omits its required completion
report, or leaves verification incomplete, the orchestrator retries the same sub-plan automatically without asking for permission, subject to the audit limit
below.

Keep sub-plans sequential; agents may work concurrently within the current sub-plan only. Implementation sub-plans block dependents until they pass. Preserve
completed work, carry forward failure evidence, and adapt each retry. After repeated failures, the orchestrator follows the retry procedure's diagnosis gate
before another attempt. If diagnosis cannot identify an actionable next step, continue investigating and retrying remaining in-scope work; a new approach is not
required. Stop implementation only for user cancellation or a confirmed blocker preventing further progress. When an agent must explain an unexplained stop,
include diagnosis and continued implementation in the same assignment. For a report-only failure, recover and verify the missing evidence without reimplementing
completed work.

Each terminal change-audit or fragility-verify-changes sub-plan has at most five total attempts, including the first attempt. Count failed, incomplete, empty,
and error results as attempts. After five unsuccessful attempts, mark that audit failed, retain the evidence, and continue to the next terminal audit or final
report. An exhausted audit does not block the next audit; it never counts as passed. Implementation completion and audit outcomes must be reported separately.

Coding sub-agents report failures and blockers with the required completion block, then stop. Only the orchestrator dispatches retries or later sub-plans; retry
authorization does not permit a coding sub-agent to launch another agent, expand its assignment, or continue to another sub-plan.

Retry authorization does not authorize broader scope, destructive actions, new permissions, or architectural/product decisions. Ask only for the specific
decision or permission that blocks further progress; never ask the user to reauthorize the retry itself. Honor an explicit user cancellation.

## Fragility verification

When this sub-plan runs `fragility-verify-changes`, apply the change-scoped relevance gate in `fragility-commons/change-relevance.md`. For every accepted
finding, make the smallest correct code and test change, run the focused tests, and repeat verification until no eligible proved finding remains. Do not create,
request, or hand off to a new remediation plan, and do not invoke `feature-planning`, `plan-review`, `plan-resync`, or `plan-split`. Stop before plan deletion
only if remediation needs a user decision; ask that decision directly.

## Qlty code-smell reduction

Qlty was already installed and configured before this execution. Run only the `qlty smells` commands assigned to this sub-plan. For every assigned baseline
smell, fix the changed code and rerun `qlty smells <affected paths>` until that smell is gone and no new smell appears in changed code. The final verification
sub-plan must run `qlty smells --all` from the repository root and compare it with the recorded baseline. Do not install Qlty, run `qlty init`, or edit
`.qlty/qlty.toml`.
