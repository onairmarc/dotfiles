# Completion evidence recovery prompt

You are a coding agent. Recover the missing completion evidence for this sub-plan; the orchestration agent will assess the whole sub-plan.

**Sub-plan file:** `<$PLAN_DIR/<filename>>`

**Evidence to recover:** <specific missing fields, criteria, verification results, and available records>

**Permitted verification:** <exact commands or inspection needed to establish current evidence, with reasons for repeating any successful action>

Read the sub-plan and `$PLAN_DIR/.agent-instructions.md`. Preserve existing work. Inspect the listed evidence and run only the assigned verification; do not
reimplement completed work. Report any evidence that cannot be recovered and why. Do not claim unverified criteria or tests passed.

End your response with exactly this block. `done` means the assigned evidence was recovered, not that the entire sub-plan passed.

```text
RESULT: done | failed
FILES: <comma-separated repository-relative paths, or "none">
TESTS: <each exact command and pass/fail result, or "not applicable">
```
