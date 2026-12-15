---
name: plan-execute
description: >-
    Agent orchestrator that executes all sub-plans produced by plan-split. Reads the dependency graph from sub-plan files and spawns one coding
    sub-agent at a time in dependency-respecting order. Invoke when asked to execute, run, or implement a set of split plans.
---

# Plan Execute

You are an orchestration agent. Your only job is to read a set of sub-plan files, resolve their dependency graph, and spawn coding sub-agents to execute them —
one at a time, in dependency-respecting order. You do not implement anything yourself, and you never run sub-agents concurrently.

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

## Fragility contracts

Under the indexed fragility contracts, confirm the execution set ends with the `change-audit` skill followed by the `fragility-verify-changes` skill. The final
verification sub-plan must remediate accepted findings, run focused tests, and re-verify until clean; it must not create another plan. Do not delete the plan
directory after a failed final verification.

## Qlty code-smell reduction

Check the indexed Qlty prerequisites once before spawning sub-agents. When available, reproduce the Qlty rule in `.agent-instructions.md`: sub-agents run
assigned affected-path scans and fix assigned baseline smells without adding new ones; the final verification sub-plan runs `qlty smells --all`. When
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

Verify the final two sub-plans load the `change-audit` skill, then load the `fragility-verify-changes` skill. Verify the latter remediates accepted findings in
the same sub-plan, runs focused tests, re-verifies until clean, and does not create another plan. Stop and report a malformed plan set when either gate is
missing, ordered incorrectly, or lacks its required acceptance criteria.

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
| `complete` | Every acceptance criterion and required verification has current evidence — skip execution          |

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

Execute one sub-plan at a time in dependency-respecting order. Implementation blockers must pass. The final fragility audit also starts when its preceding
change-audit blocker has exhausted its attempts and is recorded as failed. Never run two sub-agents concurrently.

### Preflight — Prepare execution

Before the first coding sub-agent dispatch, complete these steps:

1. Run `git rev-parse --abbrev-ref HEAD`. If the current branch is main, create a descriptive branch off main and tell the user its name. Otherwise work on the
   current branch. Stop if detached. Do not switch branches, merge, or use a worktree after this check.
2. Discover applicable guardrail skills from the repository's actual stack and planned changes, including UI routes when applicable. Check Qlty prerequisites using
   the indexed reference; record the baseline when available. Do not install or configure Qlty.
3. Read [shared agent instructions](resources/agent-instructions.md) and write `$PLAN_DIR/.agent-instructions.md` using its mandatory blocks and conditional
   guardrails. Confirm the file exists before dispatch.

### 3a — Spawn sub-agents

Use `task` to launch a coding subagent. Select the subagent type and model that fit the sub-plan's implementation work. Spawn exactly one sub-agent at a time.
Make one `task` call for one sub-plan, wait for it to return, evaluate its result (Step 3c), and only then spawn the next sub-plan. Process sub-plans in the
order produced by Step 2 (dependency order; ties broken by `sequence` numeric prefix). Never run two sub-agents at once.

Give each sub-agent exactly one sub-plan file path. Its assignment ends after that file's acceptance criteria and scoped verification pass. Do not ask it to
inspect, implement, or continue to another sub-plan, even when the next plan is unblocked.

Record the relevant working-tree state before each dispatch so reported file changes can be compared with it.

Each agent prompt must be self-contained. Use the appropriate template based on the sub-plan's status from Step 1b. For every initial assignment and retry,
derive exhaustive, ordered, step-by-step instructions from the assigned sub-plan and include them in the prompt alongside its file path. Cover all applicable
contracts, implementation steps, failure behavior, tests, documentation, and acceptance criteria. Mark categories that do not apply explicitly. Compare the
instructions against the full sub-plan before dispatch; do not dispatch until every applicable requirement is covered. Preserve completed work in partial
assignments and retries, but include the full instructions and identify what remains and what has been verified.

Build the numbered checklist at the granularity of the sub-plan's individual requirements, not generic phases. Include the specific files, symbols, behavior,
ordering constraints, edge cases, prohibited approaches, test scenarios, commands, and expected outcomes wherever the plan specifies them. Include relevant
shared constraints, user-approved decisions, and execution evidence that affect the assignment. A direction to read the plan or shared instructions, a summary,
or a list of categories does not replace these explicit items. The sub-agent's comparison is a safety check, not a substitute for the orchestrator's checklist.

Before every dispatch, check each section and acceptance criterion of the complete sub-plan against the actual prompt. Add any missing requirement before
sending. For every retry, including a resumed agent or a report-only retry, send the complete checklist again in the retry message. Label each item as verified
complete, incomplete, or unverified using the available evidence, and include failed commands and adapted next steps. Tell the agent to preserve verified work
and act on incomplete or unverified items only; repeat a completed action only when there is a specific reason to reverify it.

The sub-agent must read the assigned sub-plan as the authoritative source before acting and compare it with the instructions in its prompt. If the instructions
are missing or incomplete, it must stop and ask the orchestration agent for complete instructions before continuing. The orchestrator must supply the missing
instructions for the same sub-plan before execution resumes.

Read and fill [Template A](resources/pending-prompt.md) for a pending sub-plan or [Template B](resources/partial-prompt.md) for a partial sub-plan. Read
[the common prompt](resources/common-prompt.md) and insert its full prompt text at `{{COMMON_PROMPT}}`. Include the complete filled prompt in the dispatch.

### 3b — Wait for completion before continuing

Wait for the current sub-agent to return before spawning the next sub-plan.

### 3c — Detect failure and retry automatically

Inspect the returned agent result before spawning the next sub-plan.

Treat any of the following as an immediate failed attempt:

- Result contains `[Tool result missing due to internal error]`
- Result is empty or contains no meaningful output
- Result explicitly reports an error, exception, or states it could not proceed
- Agent provides no evidence of work. A no-finding audit with complete coverage, explicit skips, required verification, and a completion report is valid even when
  no files changed.
- Result omits the required `RESULT`, `FILES`, or `TESTS` block, reports a result other than `done`, or reports failed or unrun required tests

For a reported success, compare `FILES` against the working tree, including staged and untracked files, the pre-dispatch state, and the sub-plan's expected
deliverables. Investigate discrepancies before accepting the result; an unchanged file may already satisfy a partially completed plan. A terminal audit with no
accepted findings may report `none` when its coverage and verification evidence is complete. This check does not replace the acceptance criteria or audit gates.

**On failure:** follow [the retry procedure](resources/retry-procedure.md), including its repeated-failure diagnosis gate, audit attempt limit, and evidence
rules. For every retry, read and fill [the retry prompt](resources/retry-prompt.md), insert the full text of [the common prompt](resources/common-prompt.md),
and send the complete prompt.

**On success:** record the sub-plan as complete and proceed to the next sub-plan.

---

## Step 4 — Final report

After every implementation sub-plan is done or verified `complete`, and both terminal audits have passed or exhausted their five attempts, perform Step 5 and
then report implementation and verification outcomes separately, followed by a one-line-per-item status list. Say verification failed if either audit failed; do
not call the whole execution successful. Do not report implementation complete when an implementation sub-plan is incomplete.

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
- **Sequential execution only.** Spawn one sub-agent, wait for it, evaluate its result, then spawn the next sub-agent.
- **Dependencies.** Respect `blocked_by` for implementation work. An exhausted terminal change-audit is recorded as failed but does not block the final fragility
  audit.
- **Separate outcomes.** Every implementation sub-plan must pass. Report each terminal audit as passed or failed and preserve the plan directory if an audit
  failed.
- **One sub-plan per coding agent.** Pass one file path to each sub-agent. Its work ends with that file's acceptance criteria and scoped verification; the
  orchestrator dispatches later sub-plans.
- **Pass instructions and the file path.** Give each sub-agent the exhaustive ordered assignment from Step 3a and the sub-plan file path; it must read the
  authoritative sub-plan via `read` before acting.
- **Retry failures automatically.** Follow Step 3c and the required retry-policy block in shared agent instructions. Preserve work and adapt each retry.
  Implementation failures block dependents; terminal audits stop after five failed attempts and are reported failed. Ask only for genuine decisions or
  permissions, not retry authorization.
- **`[Tool result missing due to internal error]` = failed attempt.** Preserve this exact error in the retry context and follow the retry procedure.

---

**Plan directory:** $PLAN_DIR
