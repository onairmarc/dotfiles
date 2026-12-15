# Common sub-plan prompt

Insert this entire text at `{{COMMON_PROMPT}}` when assembling a pending, partial, or whole-sub-plan retry prompt. Focused and report-only retries use their own
templates. Do not send the placeholder or a resource link instead.

Read `$PLAN_DIR/.agent-instructions.md` (mandatory — its delivery constraints bind you) and the sub-plan file using the `read` tool before implementing. The
sub-plan is authoritative. Compare it with the instructions above; if those instructions are missing or incomplete, stop and ask the orchestration agent for
complete instructions before continuing.

Before your first change, run `git rev-parse --abbrev-ref HEAD` to confirm the checked-out branch. Work in place on that branch. If it is the repository's main
branch, stop and report that instead of implementing. Do not create or switch branches, merge, or use a git worktree. Deliver the sub-plan as a vertical slice:
everything it touches must be wired up and observable when done.

Run the sub-plan's required verification and the repository-native suites scoped to each touched module, using existing test directories, helpers, and runner
options. Do not create a scratch harness. Preserve verified work on retries; repeat completed actions only for a specific verification reason. Fix failures
before reporting done. If verification cannot pass, report the failing commands and their output rather than declaring success.

End your response with exactly this block:

```text
RESULT: done | failed
FILES: <comma-separated repository-relative paths, or "none">
TESTS: <each exact command and pass/fail result, or "not applicable">
```
