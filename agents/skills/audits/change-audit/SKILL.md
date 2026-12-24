---
name: change-audit
description: "Change-scoped audit: validates, dedupes, ranks, and implements fixes for code changed on the current branch"
---

Audit every file changed on the current branch for materially useful simplifications in data structures, state representation, control flow, algorithms, and
ownership — then implement the accepted fixes.

You are the coordinator. Continue until every changed subsystem has been reviewed, validated, and fixed where appropriate.

# Report output

Output the audit report in the terminal by default. Write it to disk only when the user explicitly asks for an audit file. Do not ask whether to write the
report to disk.

# 0. Determine the change set

Identify the base branch this branch diverged from. Run `ai plans preflight '<repository directory>'` and use `branch.main` as a candidate when `ok` is true.
Confirm the actual comparison base from repository evidence; a branch can diverge from a different base. A branch-related `stop` does not itself prevent this
audit, and this check does not authorize branch creation. If `ai` is unavailable or cannot identify main, determine the base using Git. Run:

```
git diff --name-only --diff-filter=d $(git merge-base HEAD <base-branch>)..HEAD
```

This produces the complete list of changed files. Group them into logical subsystems by directory, namespace, or functional area. Files that do not contain
auditable source code (images, lockfiles, migrations, generated files) should be noted and skipped.

If the branch has no changed files compared to the base, stop and report that there is nothing to audit.

# 1. Establish the coverage contract

From the changed-file list, inventory every affected subsystem.

Read [`audit-commons/inventory.md`](../audit-commons/inventory.md) for the subsystem fields, status values, and scratchpad structure. Scope ownership boundaries
to the changed files, but read unchanged neighbors for context.

Account for each changed file, with a reason for files skipped as non-source. Review changed source for material candidates; a file with no candidate is
complete. Record reviewed paths and skip reasons as work proceeds so a retry can resume without guessing. The full impact trace in Step 5 applies before editing
an accepted candidate; a no-finding review does not require speculative recursive tracing. Follow any stricter repository instructions that apply.

An eligible finding originates in source already changed on the branch. Reading unchanged code does not make it eligible for a finding. Before accepting a fix,
identify the smallest complete set of edits and tests needed to implement that finding safely. An unchanged file may be edited only for those supporting
changes. Inspecting or editing a supporting file does not bring the rest of that file, its callers, or its subsystem into audit scope. Do not add cleanup,
refactoring, or independent findings discovered through a supporting edit. Do not chain supporting edits into independently motivated changes. Reject or narrow
a proposed simplification if it requires a cascading refactor or work beyond its bounded implementation and verification.

# 2. Run bounded subsystem reviews

Read [`audit-commons/worker-brief.md`](../audit-commons/worker-brief.md) for dispatch rules, the worker brief, and the output schema.

**Scope qualifier — prepend to each worker's brief:** "Find candidates in branch-changed source only. Read unchanged files for context. Identify the minimum
supporting edits and tests needed for each candidate; supporting files do not become new audit scope. Reject candidates that require cascading refactors or
unrelated work."

# 3. Validate and synthesize

Read [`audit-commons/validation.md`](../audit-commons/validation.md) and follow the validation and synthesis pass.

Read [`audit-commons/workflow-lenses.md`](../audit-commons/workflow-lenses.md). Apply each required lens once for every changed subsystem and record its result
as a recommendation or explicit skip.

Evaluate each lens against the changed behavior and available evidence. An evidence-backed skip completes a lens when no material candidate emerges. Investigate
a concrete risk or proposed edit as far as needed to establish its impact; do not invent findings or demand proof of unrelated behavior.

# 4. Audit the audit

Use Step 3's `validation.md` for the fresh audit-the-audit pass. Scope the coverage check to the changed files — if the
pass finds a real omission within the change set, add an explicit subsystem row and audit it.

# 5. Implement the fixes

For each accepted recommendation, in priority order:

1. Trace the paths needed to understand the proposed edit and its credible risks before editing. Expand the trace when evidence warrants it.
2. Implement the simplification. Edit only the minimum set of files required. Do not introduce unrelated changes.
3. Run the test suite scoped to the module (s) containing the changed files — never the whole-repo suite — plus static analysis, after each fix. When the change
   spans several modules, run each touched module's suite separately. If tests fail, fix the root cause — do not disable tests or suppress warnings.
4. Update the audit log with the fix applied status.

If a recommendation cannot be safely implemented without risking regression or requiring a user decision (ambiguous requirements, competing tradeoffs,
destructive actions), flag it to the user with full context via `question` instead of implementing.

# 6. Final verification

After all fixes are applied:

- Run the test suite scoped to the module (s) touched by the change — each touched module's suite separately when several — plus static analysis, one final time.
  Never the whole-repo suite.
- Verify no unrelated files were modified.
- Update the scratchpad with the final status of every subsystem row.

The audit is complete only when:

- every changed subsystem has been reviewed;
- every subsystem has a recommendation with an applied fix or explicit skip;
- every finding has complete evidence, scope, risk, and validation fields;
- accepted in-scope duplicates and weak abstractions have been addressed without cascading work;
- priorities and dependencies are internally consistent;
- all tests and static analysis pass.
