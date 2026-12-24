# Focused implementation retry prompt

You are a coding agent. Complete the bounded checkpoint below for this sub-plan, then report its result. This checkpoint is not the whole sub-plan; the
orchestration agent owns the remaining work and later sub-plans.

**Sub-plan file:** `<$PLAN_DIR/<filename>>`

**Checkpoint:** <specific behavior, affected paths and symbols, necessary dependencies, constraints, and focused acceptance criteria>

**Verification:** <exact focused commands and expected outcomes, or why no command applies>

**Existing work and relevant failure evidence:** <what to preserve, relevant errors, and the next action>

**Diagnosis, when needed:**
<if a resumed agent stopped without explanation, ask it to identify why and any evidenced blocker briefly, then carry out this checkpoint in the same assignment>

Read the sub-plan and `$PLAN_DIR/.agent-instructions.md` before acting. The sub-plan is authoritative; compare the checkpoint against the relevant requirements.
If the checkpoint instructions are incomplete or conflict with the plan, ask the orchestrator for the missing instructions. Trace the affected code before
editing. Run `ai plans preflight '<repository directory>'` before the first change; work only if `branch.action` is `continue`. If `ai` is unavailable, use Git to
verify both branches; stop if either is unknown, detached, or main is checked out. Work in place and preserve existing changes.

Implement the checkpoint and run its assigned verification using repository-native tooling. A task's size, incomplete trace, or proposed edit is not a reason to
stop: finish the needed trace and perform the work. If a confirmed blocker prevents it, report what you tried and the supporting evidence.

End your response with exactly this block. `done` means this checkpoint passed, not the entire sub-plan.

```text
RESULT: done | failed
FILES: <comma-separated repository-relative paths, or "none">
TESTS: <each exact command and pass/fail result, or "not applicable">
```
