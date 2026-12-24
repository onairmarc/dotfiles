# Common sub-plan prompt

Read `$PLAN_DIR/.agent-instructions.md` (mandatory — its delivery constraints bind you) and the sub-plan file using the `read` tool before implementing. The
sub-plan is authoritative. Compare it with the instructions above; if those instructions are missing or incomplete, stop and ask the orchestration agent for
complete instructions before continuing.

Before your first change, run `ai plans preflight '<repository directory>'` and work in place only if `branch.action` is `continue`. Stop and report a main branch,
detached HEAD, or unknown main branch. If `ai` is unavailable, use Git to verify both branches and stop if either is unknown, detached, or main is checked out.
Do not create or switch branches, merge, or use a git worktree. Deliver the sub-plan as a vertical slice: everything it touches must be wired up and observable
when done.

Run the sub-plan's required verification and the repository-native suites scoped to each touched module, using existing test directories, helpers, and runner
options. Do not create a scratch harness. Preserve verified work on retries; repeat completed actions only for a specific verification reason. Report any
transient verification failures as required by the shared instructions. Fix persistent failures before reporting done. If verification cannot pass, report the
failing commands and their output rather than declaring success.

End your response with exactly this block:

```text
RESULT: done | failed
FILES: <comma-separated repository-relative paths, or "none">
TESTS: <each exact command and pass/fail result, or "not applicable">
```
