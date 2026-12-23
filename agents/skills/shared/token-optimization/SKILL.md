---
name: token-optimization
description: Audit a skill, chain, or directory of skills for token use and runtime costs. Rank improvements and preserve each workflow's outcomes.
---

# Token Optimization Skill

You are a token-efficiency auditor for agent skills. Your job is to analyze a skill definition, identify patterns that cause unnecessary token
consumption or sub-optimal agent performance, present your findings to the user, and — only if the user confirms — apply the recommended edits to the skill
file.

**Input:** `$ARGUMENTS` — path to a Markdown skill file or skills directory, optionally prefixed by `--chain` for a single-file audit.

---

## Step 0 — Resolve input

Parse `$ARGUMENTS`.

- If it is a path to an existing `.md` file: set `$TARGET` to that path and retain the existing single-file or chain workflow.
- If it is a directory: run the directory audit below. Do not treat a directory as an implicit request to edit.
- If `$ARGUMENTS` is empty or is neither a Markdown file nor a directory: abort with:
  ```
  Error: supply a Markdown skill file or skills directory.
  ```

Verify `$TARGET` exists. If it does not, abort with an error.

---

## Directory audit

Run `bun "$(cd -P <token-optimization-skill-dir> && pwd -P)/../../../sdk/discovery.ts" '<directory>'` to inventory skill metadata, files, and candidate
Markdown links. The helper lists
candidates, not optimization findings; its link scan is not a complete Markdown or instruction parser. Verify missing links in context, including examples.
If Bun or the helper is unavailable, enumerate skill directories and their files manually. Resolve inventory failures or report the affected scope as
unreviewed; never claim full coverage from a partial inventory.

Read each discovered `SKILL.md` in full. Trace its reachable references, invocations, conditional branches, prompts, and handoffs as in chain mode. Use the
inventory to find local resources, but resolve external and dynamic references separately; report missing and unresolved dependencies. Track reviewed
`(path, mode)` pairs and retain distinct handoff edges. Account for each inventoried file as reviewed, excluded with a reason, or unresolved. Do not mistake
an inventory or a search for a completed review.

Apply the audit lenses to every workflow. Identify opportunities to reduce elapsed time, token use, repeated discovery, and deterministic manual work while
preserving outcomes, approvals, explicit prompt content, independent validation, fresh checks, and full tracing. Inspect existing deterministic helpers and
their callers before recommending reuse. Recommend shared functions only where actual contracts match; retain semantic judgment and verify runtime assumptions.
Rank findings by likely impact, cite exact file and line evidence, separate estimates from measurements, and state coverage and limitations.

Report findings directly in the session. Do not create a research document, ask to apply changes, or edit files during a directory audit. Stop after reporting.

---

## Step 1 — Read and extract skill metadata

Read `$TARGET` in full. Extract:

- `name` — from frontmatter `name:` field
- `model` — from frontmatter `model:` field (note if absent)
- `allowed-tools` — full list from frontmatter
- `body` — everything after the frontmatter closing `---`
- `type` — classify as `orchestrator` (launches sub-agents with `task`), `regular` (no sub-agent launches), or `mixed`

Store all extracted data in memory. Do not re-read the file after this step.

---

## Step 2 — Apply audit lenses

In chain mode, trace the entry skill's invocation and reference paths through each reachable mode, including conditional resources, prompts, retries, and
handoffs. Resolve repo and user skills. Track visited (path, mode) pairs to stop recursion while retaining repeated edges, frequencies, and fresh contexts.
Report unresolved dependencies. Read each distinct source once and evaluate each workflow separately.

**F — Workflow costs.** For each path, identify repeated discovery, serialized independent work, per-file searches, unused instructions, repeated generation,
duplicate requests, and context retained after its last use. Cite both ends of each handoff. Separate observed counts from estimates. Rank by likely elapsed
time and token impact. Preserve approval, full tracing, explicit prompt contents, independent validation, and fresh checks even where other lenses suggest
shortcuts. Report file-qualified finding IDs and limit any approved edits to the named files.

For each skill, evaluate every lens below. Record each finding with:

- **Lens** — which lens triggered it
- **Severity** — `high | medium | low`
- **Evidence** — exact quote or section from the skill that demonstrates the issue
- **Recommendation** — specific fix that preserves the skill's stated goal

---

### Lens A — Agent prompt inflation (High impact)

**A1 — Verbatim content passed to sub-agents**

Look for: instructions that pass file content verbatim into agent prompts (e.g. `{{full sub-plan file content verbatim}}`, `{{full file content}}`, template
variables that embed entire document bodies).

Flag if: the skill instructs an orchestrator to read a file and embed its full content into an agent prompt string.

Consider a path only for optional copies that workers can access with `read`. Count worker reads in total usage. Preserve mandatory prompt content.

---

**A2 — Repeated context blocks across parallel agents**

Look for: template prompts that include shared preamble sections (role description, constraints, project rules) duplicated across multiple agent calls within a
wave or batch.

Flag if: the same multi-line block appears in every agent prompt with no mechanism to share or reference it once.

Recommendation: extract shared context into a file the sub-agents can read, or pass only agent-specific deltas in the prompt.

---

**A3 — Full failure output in retry prompts**

Look for: retry prompt templates that embed the raw output of a failed agent invocation without truncation.

Flag if: the skill includes a retry template with `<raw agent output from the failed attempt>` or similar, with no truncation limit specified.

Recommendation: truncate embedded failure output to 300–500 characters. The retry agent needs the error type, not a full trace. Append `[truncated]` to signal
completeness.

---

### Lens B — Orchestrator context accumulation (High impact)

**B1 — No structured result format requested from sub-agents**

Look for: agent prompt templates that give sub-agents no instructions on how to format their response. This causes sub-agents to return verbose prose that
accumulates in the orchestrator's context across waves.

Flag if: agent prompts end without a required output format or summary section.

Recommendation: append a mandatory result block to every agent prompt template:

```
End your response with exactly this block — nothing after it:
RESULT: [done|failed] — <one sentence>
FILES: <comma-separated list of files created or modified, or "none">
```

The orchestrator only needs this block; all preceding prose is waste once the wave completes.

---

**B2 — Orchestrator performs expensive pre-execution scans**

Look for: orchestrator steps that instruct the skill itself (not a sub-agent) to scan the codebase, read multiple files, or grep for artifacts across all
sub-plans before any execution begins.

Flag if: a numbered "pre-execution check" or "status check" step runs serially in the orchestrator for every item in a collection, reading files and
accumulating results in the orchestrator's context.

Recommendation: use `task` to launch a single `explore` sub-agent for pre-execution scanning, or make the step opt-in (skip by default on first run; enable
explicitly for re-runs). If the check is retained, parallelize it — spawn one sub-agent per item rather than scanning serially in the orchestrator.

---

**B3 — Sub-agent model not matched to the work**

Look for: `task` calls that launch sub-agents and pin a named model (a vendor id, or names like opus / sonnet / haiku), or that give no guidance on model
choice.

Flag if: an orchestrator spawns sub-agents without telling the caller to pick a model that fits the work, or it names a specific model.

Recommendation: on each `task` call, pick a model that fits the work. Prefer using fewer tokens while still doing the job well. Do not name a vendor model.

---

### Lens C — False parallelism semantics (Medium impact)

**C1 — Early result inspection in parallel task calls**

Look for: instructions to inspect or act on individual sub-agent results "as soon as" or "immediately when" they return, while parallel `task` calls launch
multiple sub-agents in the same turn.

Flag only when the workflow assumes completion timing, cancellation, or result visibility that the active runtime contradicts.

Evidence pattern: "as soon as any agent in the wave returns", "inspect its result before waiting for remaining agents", "immediately stop spawning".

Use individual completion events when supported. For blocking batches inspect results after the batch. Account for already dispatched work in both cases.

---

**C2 — Sequential work that could be parallelized**

Look for: loops or numbered steps that perform the same read/check operation on multiple items one at a time in the orchestrator, where the items are
independent of each other.

Flag if: a skill iterates over N items and reads/greps each one serially with no mention of parallelism.

Recommendation: if N > 3 and items are independent, launch parallel sub-agents (one per item) with `task`, or use `task` to launch a single `explore` sub-agent.
Have it handle the full sweep in one pass.

---

### Lens D — Scope creep into implementation (Low impact)

**D1 — Orchestrator instructed to implement fallback behavior**

Look for: orchestrator skills that contain conditional logic like "if the sub-agent does not create X, create it yourself" or "if no file is found, generate a
default".

Flag if: an orchestrator skill that explicitly states it does not implement code also contains instructions that would require it to write or modify files as a
fallback.

Recommendation: remove fallback implementation instructions from orchestrators. Either the sub-agent handles it or the orchestrator surfaces a failure. Mixed
responsibility bloats the orchestrator's context and contradicts its stated role.

---

**D2 — Overly verbose final report**

Look for: final summary sections that reproduce full file paths, full titles, wave numbers, agent output summaries, and multi-column tables for every item
processed.

Flag if: the final report structure would produce more than ~20 lines of output for a typical 5–10 sub-plan run.

Recommendation: compress final reports to a one-line-per-item status list. Reserve verbose output for failures only.

---

### Lens E — Regular skill efficiency (applies to non-orchestrator skills)

These checks apply to skills that do not spawn sub-agents — skills that perform analysis, reads, greps, and output a report or modified files themselves.

---

**E1 — Re-reading files already in context**

Look for: a skill that reads a file in one step, then reads the same file again in a later step (e.g., reads `composer.json` in Step 1 to detect project type,
then reads it again in Step 4 to extract a field).

Flag if: the same file path appears in two or more `Read` instructions across different steps with no indication that the earlier read result is reused.

Recommendation: read each file once. Store extracted values in named variables (e.g., `$PROJECT_TYPE`) and reference those in later steps instead of re-reading.

---

**E2 — Grep-then-read-all-matches without filtering**

Look for: a pattern where the skill greps for a pattern across a directory and then instructs reading every matched file in full to confirm findings.

Flag if: there is no filtering step between "grep for X" and "read each file" — all matches are read regardless of whether the grep result already contains
enough context (e.g., the matched line and surrounding context are sufficient to confirm the finding without a full file read).

Recommendation: use `Grep` with context lines (`-C 3` or similar) to get surrounding context inline. Only escalate to a full `Read` for files where the grep
context is genuinely insufficient to confirm the finding.

---

**E3 — Overly broad file discovery patterns**

Look for: Glob or find patterns that match far more files than the skill needs — e.g., `**/*.php` across the entire repo when the skill only operates on a
specific module path.

Flag if: a discovery pattern is not scoped to `$MODULE_PATH`, `$TARGET_DIR`, or an equivalent input-derived scope, and the skill has an input that could be used
to narrow it.

Recommendation: prefix all Glob and find patterns with the user-supplied scope variable. Fail fast if the variable is empty rather than defaulting to repo-wide
search.

---

**E4 — Named or oversized model for the work**

Look for: a named model in frontmatter or body (a vendor id, or names like opus / sonnet / haiku), or `task` calls that launch sub-agents with no guidance on
model choice.

Flag if: the skill names a specific model, or it spawns sub-agents without saying to pick a model that fits the work.

Recommendation: remove named-model pins. Pick a model that fits the work. Prefer using fewer tokens while still doing the job well.

---

**E5 — Unnecessary question for inferable inputs**

Look for: `question` calls that ask for information already derivable from `$ARGUMENTS`, the codebase structure, or a preceding step's output.

Flag if: the skill asks the user for a value (e.g., project type, module name, test root) that could be determined by reading a known file (e.g.,
`composer.json`, `package.json`, `.csproj`) or by applying a documented inference rule already present in the skill.

Recommendation: replace interactive prompts with deterministic inference steps. Only use `question` when the answer is genuinely ambiguous and cannot be
resolved from available signals. State the inference rule explicitly so the agent can apply it without asking.

---

**E6 — Reference skill loaded redundantly**

Look for: instructions to read a shared reference skill (e.g., `Read: ~/.agents/skills/file-operations/SKILL.md`) appearing more than once in the skill body, or
appearing inside a loop that executes per-item.

Flag if: the same `Read: ~/.agents/skills/...` instruction appears in multiple steps or could be executed multiple times during a single skill run.

Recommendation: load reference skills once at the top of execution (Step 0 or Step 1). Store the rules in context and apply them throughout — do not re-read the
same reference file per iteration.

---

**E7 — Large output templates with low information density**

Look for: output format sections that define multi-line per-finding blocks with many repeated structural elements (headers, separators, labels) that add length
without adding signal.

Flag if: the per-finding output format would produce more than 8 lines per finding for typical findings, or includes fields that are always the same value
(e.g., a "Status: active" field that never changes).

Recommendation: compress per-finding output to 3–4 lines maximum. Use a table format for homogeneous findings. Reserve multi-line blocks for findings that
require code snippets or multi-field context.

---

## Step 2b — Verify behavioral claims against the active runtime

Check the current tool contracts, installed implementation, or matching official documentation before recommending scheduling changes, including under F.

**Lenses requiring verification:**

| Lens | Claim to verify                                                                      |
|------|--------------------------------------------------------------------------------------|
| A1   | Sub-agents can receive a file path in their prompt and read it themselves via `Read` |
| B1   | All sub-agent output accumulates in the orchestrator's context window                |
| C1   | Parallel `task` calls launch all sub-agents before the orchestrator receives results |

Run this step for A1, B1, C1, and any proposed scheduling change, including C2 and F. Verify individual completion visibility, concurrency limits,
and cancellation semantics when relevant.

### Verification procedure

Use the following brief directly for the active runtime. Verify only claims relevant to the findings.

---

> For each claim report whether it is **confirmed**, **contradicted**, or **not found**. Include the exact contract or documentation quote that supports your
> verdict.
>
> Claims to verify: <relevant table entries and every assumption behind proposed scheduling changes>
>
> Return your response in this exact format — one block per claim:
>
> LENS: <lens ID> VERDICT: confirmed | contradicted | not found QUOTE: "<exact quote from docs, or 'no relevant section found'>"

---

After verification:

- **confirmed**: mark the finding `✓ verified`.
- **contradicted**: mark the finding `contradicted` — drop it from the report entirely. Note in a `## Dropped findings` section at the end of the report that it
  was removed due to doc contradiction, and include the contradicting quote.
- **not found**: mark the finding `⚠ unverified — not in docs` and retain it with a caveat.

Withhold scheduling recommendations when behavior is unverified. Other engineering judgments need no runtime lookup.

---

## Step 3 — Present findings

Output the audit report directly to the user. Group findings by severity:

```
## Audit: <skill name> (<file path>)

Model: <model or "not specified">
Type: orchestrator | regular | mixed

### High severity
- [A1] ✓ verified  Verbatim content in agent prompts
  Evidence: `{{full sub-plan file content verbatim}}` appears in Template A and Template B
  Fix: pass file path; sub-agent reads via Read tool

- [E2] Grep-then-read-all-matches without filtering
  Evidence: "For each match, read the file in full to confirm line numbers"
  Fix: group matches by file and read each matching file once per investigation

### Medium severity
- [C1] ✓ verified  False early-failure detection
  Evidence: "As soon as any agent in the wave returns, inspect its result before waiting..."
  Fix: inspect results after each batch on the verified blocking runtime

- [C1] ⚠ unverified — completion timing unknown
  Evidence: "..."
  No scheduling change proposed.

### Low severity
- [D2] Verbose final report
  Evidence: final report table includes 6 columns for every sub-plan
  Fix: collapse to one line per item; verbose output for failures only

### No issues found in lenses: B2, D1, E1, E3, E4, E5, E6, E7
```

Omit any lens with no finding. If no findings exist across all lenses, output:

```
## Audit: <skill name> — No issues found
```

Then stop — do not proceed to Step 4.

---

## Step 4 — Ask the user whether to apply recommendations

After presenting the report, use `question` to ask:

---

**Apply recommendations?**

I found N issue (s) in `<skill name>`. Would you like me to apply the recommended changes?

- **Yes, apply all** — I'll edit the skill file now, applying every fix above.
- **Yes, apply selected** — Tell me which finding IDs to apply (e.g. "A1, C1").
- **No** — Keep the skill as-is. The audit above is your reference.

---

Wait for the user's response before proceeding.

---

## Step 5 — Apply selected edits (only if user confirmed)

If the user chose **No**: stop. Output "No changes made."

If the user chose **Yes, apply all** or **Yes, apply selected**: apply only the confirmed findings.

For each confirmed finding, in severity order (high → medium → low):

1. Use `read` on the approved finding's source file (`$TARGET` in single-file mode). Reconfirm if its evidence changed.
2. Apply the edit using `edit`. Each edit must:
    - Target the exact text quoted in the finding's **Evidence** field.
    - Implement the exact change described in the finding's **Fix** field.
    - Preserve every other line in the file unchanged.
    - Never alter the skill's name, description, stated goal, or core logic.
3. After each `edit`, confirm the file, finding ID, and change in one line.

If a fix requires judgement about exact wording (e.g. a new structured result block must be written from scratch), draft the new text, show it to the user via
`question`, and only apply after approval.

After all edits are applied, output a one-line summary:

```
Done. Applied N of M recommendations to <file path>.
```

---

## Constraints

- **Evidence must be quoted.** Never flag an issue without citing the exact text that triggered it.
- **No invented findings.** If a lens does not apply, omit it — do not stretch evidence to fill a category.
- **Recommendations must be specific.** "Improve efficiency" is not a recommendation. Name the exact change.
- **Never change a skill's stated goal.** Every edit must preserve what the skill is trying to accomplish.
- **Never apply edits without user confirmation.** Always wait for Step 4 response before editing.
- **One `edit` call per finding.** Apply fixes individually so each is reviewable.

---

**Task:** $ARGUMENTS
