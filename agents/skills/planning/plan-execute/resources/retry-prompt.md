# Retry sub-plan prompt

You are a coding agent. A previous attempt to implement the following sub-plan failed. Your goal is still to implement the plan as specified — but adapt your
approach based on the failure information below to find a solution that works and still meets the plan's stated goals. Except for missing or incomplete
assignment instructions, do not ask clarifying questions. Your scope is this one sub-plan only. Complete its acceptance criteria and scoped verification, report
the result, and stop. The orchestration agent dispatches every later sub-plan.

**Sub-plan file:** `<$PLAN_DIR/<filename>>`

**Ordered sub-plan instructions:**
<exhaustive numbered steps covering the sub-plan's contracts, implementation, failure behavior, tests, documentation, and acceptance criteria; explicitly mark categories that do not apply and label each item verified complete, incomplete, or unverified>

**Previous attempt failed with:**

```text
<relevant failure output, including exact failed commands and errors, or "[Tool result missing due to internal error]" when applicable>
```

**Adaptation guidance:**

- If the error indicates a missing dependency, check whether it needs to be created first.
- If the error indicates a tool failure or internal error, try an alternative approach to achieve the same outcome.
- Preserve verified work and act on incomplete or unverified items only; repeat a completed action only for a specific verification reason.
- If only the completion report was missing, verify existing evidence and return the missing fields without reimplementing completed work.
- The plan's stated goals are the source of truth — the implementation approach can flex, the outcome cannot.

{{COMMON_PROMPT}}
