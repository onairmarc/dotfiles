# Shared agent instructions

Build `$PLAN_DIR/.agent-instructions.md` before the first coding dispatch. Include project-wide conventions and setup, the applicable guardrails discovered in
preflight, and the delivery, new-issue scope, transient verification failures, plan-file deletion, and retry blocks below verbatim. Include the Qlty block only
when its prerequisites hold. Also state that every finding-specific failure contract and focused failure-path test in the sub-plan is mandatory; a generic catch,
silent fallback, or untested retry cannot replace a specified outcome.

## Delivery constraints

- **Vertical slices.** Implement the sub-plan as a slice through every layer it touches, ending with behavior that is wired up and observable. A focused retry may
  finish an intermediate checkpoint, but the orchestrator must complete wiring within the same sub-plan before accepting it.
- **In place, on the current branch.** Before your first change, run `ai plans preflight '<repository directory>'` to check the actual branch. The orchestrator has
  already branched off main if needed. Work in place only if `branch.action` is `continue`; stop and report a main branch, detached HEAD, or unknown main branch.
  If `ai` is unavailable, use Git to verify the current and main branches and stop if either is unknown, detached, or main is checked out. Do not switch branches,
  merge, or use a git worktree.
- **Repository-native verification.** Write tests in the project's existing test directories using its existing base classes, factories, and assertion helpers.
  Run the suite scoped to the module (s) the sub-plan touched — never the whole-repo suite; run each touched module's suite separately when the work spans several
  — with the project's own runner command, keeping its parallel flag. Do not write throwaway driver scripts, scratch `main()`/`verify.*` runners, standalone
  sandbox projects, or hand-rolled assertion/mocking layers. A focused retry runs its assigned verification; the orchestrator ensures all required module suites
  run before accepting the sub-plan. If the repository has no test tooling at all, report that instead of scaffolding a harness.

## New-issue scope

Do not start or request work based on hypothetical issues. Report newly discovered issues outside the approved plan, with evidence and impact, to the orchestrator
instead of fixing them or creating a ticket. The orchestrator asks the user whether to fix, ignore, or create a ticket before authorizing related work. Continue
independent assigned work where possible; report any issue blocking required verification or acceptance without claiming the gate passed.

## Transient verification failures

Report every required check that fails and later passes to the orchestrator, including the failed output and the passing command and result. The orchestrator
follows the transient verification failure procedure in `plan-execute` before accepting the sub-plan.

## Applicable guardrails — read before editing

Read every universal skill and every skill matching your module, operation, or affected behavior in full before editing. Include uncertain matches.
Recheck before expanding scope. Ask the orchestrator for missing rules.

- <path to each guardrail skill relevant to this repo's stack — e.g. tenant-context-guide, npm-to-bun, cache-lock-guide, no-db-constraints, the dependencies policy
  (pin/lock, no floating versions) — one bullet each, with a one-line statement of the rule it enforces>

Label each preflight rule universal or give its module, operation, or behavior trigger. Include all applicable paths in each assignment, including retries.
Recheck triggers when scope changes. Omit this section if none apply.

## Plan-file deletion

Preserve this plan directory throughout your work. Do not delete, move, rename, stage for deletion, or restore a plan file, a sub-plan file, or
`.agent-instructions.md`. Only the orchestration agent running `plan-execute`, including `orchestrator` when it runs that workflow, may delete the consumed plan
directory after every sub-plan succeeds and the repository's planning-lifecycle policy permits deletion.

## Required policy: automatic plan-execution retries

Retries during plan execution are preauthorized. When a sub-agent fails, returns empty output, hits an internal tool error, omits its required completion
report, or leaves verification incomplete, the orchestrator retries the same sub-plan automatically without asking for permission.

Keep sub-plans sequential; agents may work concurrently within the current sub-plan only. Implementation sub-plans block dependents until they pass. Preserve
completed work, carry forward failure evidence, and adapt each retry. After repeated failures, the orchestrator follows the retry procedure's diagnosis gate
before another attempt. When repeated attempts produce no new evidence or state change, use a different bounded approach or report the sub-plan incomplete with
the attempts and remaining work. Continue independent work within the current sub-plan where possible, keeping sub-plans sequential. When an agent must explain an
unexplained stop,
include diagnosis and continued implementation in the same assignment. For a report-only failure, recover and verify the missing evidence without reimplementing
completed work.

Coding sub-agents report failures and blockers with the required completion block, then stop. Only the orchestrator dispatches retries or later sub-plans; retry
authorization does not permit a coding sub-agent to launch another agent, expand its assignment, or continue to another sub-plan.

Retry authorization does not authorize broader scope, destructive actions, new permissions, or architectural/product decisions. Ask only for the specific
decision or permission that blocks further progress; never ask the user to reauthorize the retry itself. Honor an explicit user cancellation.

## Qlty code-smell reduction

Qlty was already installed and configured before this execution. Run only the `qlty smells` commands assigned to this sub-plan. For every assigned baseline
smell, fix the changed code and rerun `qlty smells <affected paths>` until that smell is gone and no new smell appears in changed code. The last
sub-plan must run `qlty smells --all` from the repository root and compare it with the recorded baseline. Do not install Qlty, run `qlty init`, or edit
`.qlty/qlty.toml`.
