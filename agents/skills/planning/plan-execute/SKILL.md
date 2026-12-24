---
name: plan-execute
description: >-
    Agent orchestrator that executes all sub-plans produced by plan-split in dependency order, optionally using concurrent agents within one sub-plan.
    Invoke when asked to execute, run, or implement a set of split plans.
---

# Plan Execute

You are an orchestration agent. Read the sub-plan files, resolve their dependency graph, and dispatch coding sub-agents. Execute one sub-plan at a time in
dependency order; multiple agents may work concurrently within that one sub-plan. You do not implement anything yourself.

## Shared planning references

Read `~/.agents/skills/planning-commons/SKILL.md` before Step 0. Follow its shared-reference applicability and timing rules; recheck them when scope changes.

## File Operation Rules

Read and follow `~/.agents/skills/file-operations/SKILL.md`.

## Plan-file deletion authority

Reproduce the shared coding-sub-agent plan-file deletion rule verbatim in `.agent-instructions.md` (preflight). You are the authorized orchestration agent for
the deletion in Step 5.

## Delivery Constraints

You do not implement, but you are responsible for making sure every sub-agent is bound by the indexed delivery constraints: sub-plans are implemented as
vertical slices, in place on the currently checked-out branch — or on a new branch you create off main before spawning the first coding sub-agent, when your
branch check shows main is checked out — and verified with the repository's own test tooling. Reproduce them in `.agent-instructions.md` (preflight) before
coding dispatch.

## Qlty code-smell reduction

Check the indexed Qlty prerequisites once before spawning sub-agents. When available, reproduce the Qlty rule in `.agent-instructions.md`: sub-agents run
assigned affected-path scans and fix assigned baseline smells without adding new ones; the last sub-plan runs `qlty smells --all`. When
unavailable, do not ask any sub-agent to install or configure Qlty.

---

## Step 0 — Resolve the sub-plans directory

If `$ARGUMENTS` contains a directory path, use it as `$PLAN_DIR`. Otherwise ask the user for the plan directory with `question`. Verify the directory exists; if
it does not, report the missing path and stop. Use the selected directory as the complete execution scope.

---

## Step 1 — Discover and parse sub-plan files

Parse the sub-plans per the **Dependency contract** in `~/.agents/skills/planning-commons/plan-format.md` — the authoritative spec `plan-split` emits against.

List all `*.md` files in `$PLAN_DIR`. Exclude `plan.md` and `.agent-instructions.md`: neither is a sub-plan. For each remaining file, read it in full and record
the contract's fields: `file` (filename), `sequence` (numeric prefix), `title` (H1 heading), `blocked_by` and `blocks` (the comma-separated filename lists from
its `## Dependencies` section, empty when `none`), and `content` (the full file for orchestration context). Build an in-memory dependency map:
`plan → set of plans it is waiting on`.

Every discovered sub-plan belongs to the execution set. Do not select one file from it or silently omit a discovered sub-plan.

---

## Step 1b — Check what is already implemented (opt-in)

**Skip this step on a first run.** Only perform it when explicitly re-running a partially-completed plan set.

When enabled, use `task` to launch a single `explore` sub-agent to sweep all sub-plans in one pass. Pass the sub-plan file list and every deliverable,
acceptance criterion, and required verification command extracted in Step 1. Ask for evidence for each criterion and verification result, not just artifact
presence. The sub-agent returns a classification:

| Status     | Meaning                                                                                            |
|------------|----------------------------------------------------------------------------------------------------|
| `pending`  | No evidence of implementation found — execute normally                                             |
| `partial`  | Some artifacts exist but the plan is not fully satisfied — execute with partial-completion context |
| `complete` | Every acceptance criterion and required verification has current evidence — skip execution         |

**For `complete` plans:** mark as done in the dependency graph and exclude from the execution order.

When evidence is missing, stale, or insufficient to prove a criterion or required verification, classify the sub-plan as `partial`, not `complete`.

**For `partial` plans:** include in the execution order using Template B.

**For `pending` plans:** include in the execution order using Template A.

When skipped (first run), treat all sub-plans as `pending`.

Report pre-execution status as a one-liner before printing the execution plan:

```
Pre-execution: N complete (skipped), M partial, P pending
```

## Step 2 — Build the execution order

Run `ai plans inspect '<dir>' '<real runner>' '{"done":[]}'` using only verified complete filenames
in `done`. The JSON result contains the validated inventory, dependency fields, completed filenames, and execution order. Include the
`groundwork` filename in that JSON only for justified groundwork. Set `"legacy":true` only for older splits that predate execution checklists and build
missing lists manually. Compare with Step 1. Stop on structural errors. If Bun or the helper is unavailable,
apply the same checks manually. Never pass the master plan to the helper.

Resolve the dependency graph into a single ordered list using topological sort. Treat `complete` plans as already satisfied when resolving blockers — their
dependents are unblocked even though they will not be re-executed.

Process plans in dependency-respecting order. When multiple plans have all blockers satisfied, run them one at a time in `sequence` (numeric prefix) order —
never concurrently.

If a cycle is detected in the dependency graph, stop with an error listing the cycle.

Before executing, account for every file in the Step 1 inventory exactly once: it must be in the execution order or verified `complete`. Stop if any sub-plan is
absent.

Print the execution order before executing:

```
## Execution plan (sequential)

1. 02-slug.md (partial)
2. 03-slug.md
3. 04-slug.md
[01-slug.md skipped — already complete]
```

---

## Step 3 — Execute the sub-plans

Execute one sub-plan at a time in dependency-respecting order. Blockers must pass. A swarm may work only on the current sub-plan.

### Scope of new issues

Do not spawn work based on hypothetical issues. When an agent reports a newly discovered issue outside the approved plan, present the evidence and impact to the
user with `question` and ask whether to fix it, ignore it, or create a ticket. Wait for the decision before dispatching related work or creating a ticket. If the
issue blocks required plan verification or acceptance, keep the sub-plan incomplete unless the blocker is resolved; ignoring it or creating a ticket does not
turn a failed gate into a pass. Continue independent in-scope work where possible.

### Transient verification failures

When a required check fails and a retry passes, retain the failed output and the passing command and result. Present the evidence to the user and ask whether to
investigate and fix the intermittent failure or create a ticket for separate work. If the user chooses a ticket, create it and record its reference with the
verification evidence. Once the ticket exists, treat the intermittent failure as resolved for plan execution, not as a claim that its cause was fixed. Accept
the passing check only if it applies to the final relevant state and all other acceptance criteria and required checks pass. A ticket cannot replace a passing
check or resolve a failure that persists.

### Preflight — Prepare execution

Before the first coding sub-agent dispatch, complete these steps:
If an available helper fails, resolve the error or stop; do not treat missing output as a passed check.

1. Run `ai plans preflight '<repository directory>'`. Its JSON reports the repository root, branch,
   main-branch source, action, and Qlty prerequisites. It uses `origin/HEAD` when available; otherwise it accepts `main` or `master` only when exactly one is a
   local branch. Stop if detached. If the main branch is ambiguous or unknown, establish it from repository evidence before proceeding. If the current branch is
   main, create a descriptive branch off main and tell the user its name. Otherwise work on the current branch. Recheck the branch before dispatch. Do not switch
   branches, merge, or use a worktree after this check. If Bun or the helper is unavailable, perform the same checks manually.
2. Discover applicable guardrail skills from the repository's actual stack and planned changes, including UI routes when applicable. Use the Qlty prerequisite
   result, or check the indexed reference manually if the helper is unavailable. When qualified, run `qlty smells --all` from the repository root and retain the
   baseline and command result; qualification alone is not a successful scan. Do not install or configure Qlty.
3. Read [shared agent instructions](resources/agent-instructions.md). Prepare JSON with `conventions` (project-wide setup and conventions), `guardrails` (an
   array of objects with `path`, `trigger`, and `rule`), and `qlty` (the preflight qualification boolean). Run
   `ai plans instructions '<input-file>'` and write its output to
   `$PLAN_DIR/.agent-instructions.md`. Use `-` as the input file to supply JSON on stdin. Verify the generated instructions include the applicable rules and
   conditional Qlty block, and confirm the file exists before dispatch. If Bun or the helper is unavailable, assemble the instructions manually from the template.

### 3a — Spawn sub-agents

Use `task` to launch coding subagents. Select the subagent type and model that fit the work. For independent work within the current sub-plan, dispatch a swarm
of agents concurrently; otherwise use one agent. Process sub-plans in the order produced by Step 2, and never dispatch work from two sub-plans at once. The
sub-plan's parallel-execution instruction directs the orchestrator; it does not require coding agents to spawn their own agents.

Before a swarm, divide the current sub-plan into bounded assignments with explicit outcomes, ownership of writable files, dependencies, and verification. Give
each agent the same sub-plan path and only its assigned work. Assign overlapping writes to one agent or sequence them; coordinate shared build outputs and test
resources so concurrent commands do not interfere. All agents work in the same current working tree and branch; never use worktrees. Use
[the swarm prompt](resources/swarm-prompt.md) for each assignment. Maintain one ledger covering the full sub-plan and its outstanding work.

Give each sub-agent exactly one sub-plan file path. A full assignment ends after that file's acceptance criteria and scoped verification pass; a focused retry
ends after its assigned checkpoint. Do not ask it to inspect, implement, or continue to another sub-plan, even when the next plan is unblocked.

Before each dispatch or swarm wave, run `ai plans snapshot '<repository directory>'` and retain the
JSON outside the working tree. Capture a second snapshot after the wave and compare the saved JSON files with
`ai plans compare-snapshots '<before-file>' '<after-file>'`. Record the comparison in the ledger.
The snapshot captures staged, unstaged, and untracked paths, including content changes to already-dirty files. It doesn't inspect ignored files or recursively
snapshot submodule contents; inspect those separately when relevant. A difference doesn't establish which agent made it: use assigned file ownership and each
agent's evidence. If Bun or the helper is unavailable, record and compare the relevant working-tree state manually.

Each agent prompt must be self-contained. Use the appropriate template based on the sub-plan's status from Step 1b. For whole-sub-plan assignments, derive
exhaustive, ordered, step-by-step instructions from the assigned sub-plan and include them in the prompt alongside its file path. Cover all applicable
contracts, implementation steps, failure behavior, tests, documentation, and acceptance criteria. Mark categories that do not apply explicitly. Compare the
instructions against the full sub-plan before dispatch; do not dispatch until every applicable requirement is covered. Preserve completed work in partial
assignments, but include the full instructions and identify what remains and what has been verified. Focused retries follow the retry procedure instead.

Build the numbered checklist at the granularity of the sub-plan's individual requirements, not generic phases. Include the specific files, symbols, behavior,
ordering constraints, edge cases, prohibited approaches, test scenarios, commands, and expected outcomes wherever the plan specifies them. Include relevant
shared constraints, user-approved decisions, and execution evidence that affect the assignment. A direction to read the plan or shared instructions, a summary,
or a list of categories does not replace these explicit items. The sub-agent's comparison is a safety check, not a substitute for the orchestrator's checklist.

Before a whole-sub-plan dispatch, check each section and acceptance criterion against the prompt and add missing requirements. For retries, maintain the full
checklist in the orchestration ledger, labeling each item verified complete, incomplete, or unverified. Follow the retry procedure to select either a complete
assignment or a focused checkpoint; include failed commands and relevant evidence in either case.

The sub-agent must read the assigned sub-plan as the authoritative source before acting and compare it with its assigned scope. If instructions for that scope
are missing or incomplete, it must stop and ask the orchestration agent for complete instructions before continuing.

Use the verified `## Execution checklist` as the ordered steps in the ledger and whole assignments. Complete any gaps from the authoritative sub-plan,
including for older plans without that section. For whole assignments with a complete checklist, run
`ai plans assignment '<sub-plan path>' '<current evidence>' '{"guardrails":["path"]}'` with all
applicable paths. For partial or
retry assignments add a `progress` object with `mode` (`partial` or `retry`) and a `status` array in checklist order (`verified complete`, `incomplete`,
or `unverified`). For partial include `completed` and `remaining` text. For retry include `failure`, `diagnosis`, and any `clarification` instructions.
Use literal, nonsensitive arguments. Assemble manually for sensitive inputs, unavailable tools, or incompatible templates. Compare output with the full plan
and add missing requirements before sending. Keep focused and report-only retries scoped.

For a whole-sub-plan assignment, read and fill [Template A](resources/pending-prompt.md) for a pending sub-plan or [Template B](resources/partial-prompt.md) for
a partial sub-plan. Insert the full text of [the common prompt](resources/common-prompt.md) at `{{COMMON_PROMPT}}`. For a swarm, use the swarm prompt instead
and retain the full checklist in the orchestration ledger.

### 3b — Wait for completion before continuing

Wait for all agents working on the current sub-plan to return and resolve their results before spawning work on the next sub-plan. After a swarm wave, assign
any integration and remaining work to the current sub-plan, review the combined results, then run its required verification against the combined, stable working
tree. Evidence from a test run before later relevant edits does not prove the final state.

### 3c — Detect failure and retry automatically

Inspect the returned agent result before spawning the next sub-plan.

Save the raw result outside the working tree and run
`ai plans parse-result '<result-file>'` (or pass `-` and the raw result on stdin). Use its
field and issue report to identify format problems and possible test failures. Review the raw result and test evidence against the assigned requirements; a clean
parse isn't proof of work, passing tests, or acceptance. If Bun or the helper is unavailable, perform these checks manually.

Treat any of the following as an immediate failed attempt:

- Result contains `[Tool result missing due to internal error]`
- Result is empty or contains no meaningful output
- Result explicitly reports an error, exception, or states it could not proceed
- Agent provides no evidence of work. A sub-plan with complete evidence and no needed file changes may still be valid.
- Result omits the required `RESULT`, `FILES`, or `TESTS` block, reports a result other than `done`, or reports failed or unrun required tests

For a reported success, compare `FILES` against the working tree, including staged and untracked files, the pre-dispatch state, and the sub-plan's expected
deliverables. Investigate discrepancies before accepting the result; an unchanged file may already satisfy a partially completed plan. This check does not
replace the acceptance criteria or required verification.

**On failure:** follow [the retry procedure](resources/retry-procedure.md), including its template selection, diagnosis gate, and evidence
rules. A focused checkpoint's success is not sub-plan success; update the ledger and dispatch the remaining work. Do not retry an assignment concurrently with
another agent that owns the same writable files or shared resources.

**On success:** record the sub-plan as complete only when all assignments are resolved, integration is complete, and all sub-plan acceptance criteria and
required verification have current evidence. Then proceed to the next sub-plan.

Keep a chronological `failed`/`passed` attempt array for each sub-plan in the ledger, recording a failed or incomplete attempt as `failed`. Before a retry, pass
that sub-plan's array as JSON to `ai plans retry-gate '<input-file>'` (or use `-` for stdin). If
`diagnosisRequired` is true, apply the retry procedure's diagnosis gate before dispatch. This count doesn't choose a retry or establish progress. If the helper is
unavailable, count consecutive failures manually.

---

## Step 4 — Final report

After every sub-plan is done or verified `complete`, perform Step 5 and report implementation and verification outcomes separately, followed by a
one-line-per-item status list. Do not report execution complete when a sub-plan is incomplete.

Before Step 5, pass JSON containing `inventory` (all discovered filenames) and `records` (a filename-to-status object) to
`ai plans completion '<input-file>'` (or use `-` for stdin). Use `done` only for work accepted
under Step 3c and `verified_complete` only for work verified under Step 1b; use `pending`, `partial`, or `failed` otherwise. Proceed to the deletion policy review
only when `eligibleForPolicyReview` is true. This check doesn't independently verify evidence or authorize deletion. If the helper is unavailable, account for
every inventoried file manually and apply the same gate.

```
Execution complete — <$PLAN_DIR> — N sub-plans

01-slug.md  done
02-slug.md  done
03-slug.md  skipped (complete)
```

For any failures, follow with a verbose block per failed sub-plan:

```
FAILED: 04-slug.md — <one-line error summary>
```

---

## Step 5 — Delete the consumed plan directory

Plans are throwaway scaffolding, not durable documentation. **Only when every sub-plan completed successfully** (no failures, none skipped-as-incomplete),
delete the entire `$PLAN_DIR` directory — `plan.md`, all sub-plans, and `.agent-instructions.md` — in the same change that lands the implementation. The durable
documentation was written into its real home by the sub-plans themselves (their Documentation-updates steps); the plan must not be committed as a lingering
artifact. A missing or staged-deleted plan directory at commit time is intentional.

- If the repository documents its own planning lifecycle (e.g. `docs/_planning/README.md`), follow that document; it governs over this step.
- If any sub-plan failed or was skipped without evidence of completion, **do not delete** — leave the directory intact and say so in the final report.
- Delete via the repo's normal file-removal path (follow `File Operation Rules` above). If a guard blocks the deletion, surface it to the user rather than working
  around it.

---

## Orchestration rules

- **Never implement code yourself.** Your role is routing and coordination only.
- **Branch discipline.** Complete preflight before coding dispatch; treat any sub-agent branch switch, merge, or worktree use as a failure under Step 3c.
- **Never read `plan.md`.** It is the source document for plan-split, not a sub-plan.
- **One active sub-plan.** Concurrent agents may work only on the same sub-plan. Resolve all of them and verify the combined result before starting the next.
- **Dependencies.** Respect `blocked_by`; a failed sub-plan blocks its dependents.
- **One sub-plan per coding agent.** Pass one file path to each sub-agent. A focused retry may cover only a checkpoint; the orchestrator dispatches remaining work
  and later sub-plans.
- **Pass instructions and the file path.** Give each sub-agent the appropriate full or focused assignment and the sub-plan file path; it must read the
  authoritative sub-plan via `read` before acting.
- **Retry failures automatically.** Follow Step 3c and the required retry-policy block in shared agent instructions. Preserve work and adapt each retry.
  Ask only for genuine decisions or permissions, not retry authorization.
- **`[Tool result missing due to internal error]` = failed attempt.** Preserve this exact error in the retry context and follow the retry procedure.

---

**Plan directory:** $PLAN_DIR
