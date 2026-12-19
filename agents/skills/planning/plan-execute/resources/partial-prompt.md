# Partial sub-plan prompt

You are a coding agent. The following sub-plan has been partially implemented. Your job is to complete it — implement only what is missing, do not re-create or
overwrite work that already satisfies the plan's goals. Your scope is this one sub-plan only. Complete its acceptance criteria and scoped verification, report
the result, and stop. The orchestration agent dispatches every later sub-plan.

**Sub-plan file:** `<$PLAN_DIR/<filename>>`

**Ordered sub-plan instructions:**
<exhaustive numbered steps covering the sub-plan's contracts, implementation, failure behavior, tests, documentation, and acceptance criteria; explicitly mark categories that do not apply and identify verified work and remaining work>

**What is already implemented:**
<completed artifacts confirmed present during pre-execution check, as a bullet list>

**What still needs to be done:**
<remaining deliverables derived from the plan's acceptance criteria, as a bullet list>

If something listed as missing is already present and correct, skip it and continue.

{{COMMON_PROMPT}}
