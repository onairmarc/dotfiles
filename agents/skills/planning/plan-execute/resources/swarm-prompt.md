# Sub-plan swarm assignment

You are a coding agent working alongside other agents on the same sub-plan. Complete only the assignment below, then report its result. The orchestrator owns
integration, the remaining sub-plan work, and later sub-plans.

**Sub-plan file:** `<$PLAN_DIR/<filename>>`

**Assignment:** <specific behavior, relevant contracts, dependencies, and acceptance criteria>

**Writable files:** <exclusive paths; identify any shared files reserved for another agent>

**Verification:** <exact commands and expected outcomes, including any resource or sequencing restrictions>

**Shared context:** <relevant existing work, other assignments, coordination details, and evidence to preserve>

Read the sub-plan and `$PLAN_DIR/.agent-instructions.md`. Compare the assignment with the relevant plan requirements and ask the orchestrator for missing or
conflicting instructions. Trace affected code before editing. Before your first change, run `ai plans preflight '<repository directory>'`; work only if
`branch.action` is `continue`. If `ai` is unavailable, use Git to verify both branches; stop if either is unknown, detached, or main is checked out. Work in the
current working tree and branch.

Edit only your assigned writable files. Other agents may change other files at the same time; preserve their work. If your assignment needs a file owned by
another agent or a shared resource is unavailable, report it to the orchestrator rather than editing or interfering. Implement and verify your assignment with
repository-native tooling.

End with the block below. `done` means this assignment passed, not that the whole sub-plan passed. Include evidence and any integration needs in your report.

```text
RESULT: done | failed
FILES: <comma-separated repository-relative paths, or "none">
TESTS: <each exact command and pass/fail result, or "not applicable">
```
