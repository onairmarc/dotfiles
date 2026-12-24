# Optimization planning handoff

Load only for planning. Send `feature-planning` the project name, path, type, test runner, discovery facts, full findings, confirmed standards, and verbatim
caller context. State when standards or context are absent. Include the applicable hard constraints and exclusions from the calling reference. For React
include the selected rules skill and track. For TanStack include installed libraries and both sets of findings. Produce one plan for the existing project.

Keep the standard plan structure, replacing implementation steps with two phases and one PR per phase:

1. **Phase 0 — Baseline coverage.** Run the existing suite filtered to the project and record passing tests. Stop on any failure. For each unpinned issue,
   add tests asserting current behavior. Use xUnit or NUnit for C#, or the existing Vitest or Jest runner for React and TanStack with Testing Library if
   already used. Commit baselines separately as `test({project}): baseline tests before optimization`. Rerun the suite. Require every test to pass.
2. **Phase 1 — Optimizations.** Number one step per issue. Name the file and method or component/hook, show exact before and after code, and include a caller
   search command. Cite the chosen React rule slug for React issues, or the verified source and fallback label when the rules skill was unavailable. Carry fallback
   coverage limits into the plan. Use installed TanStack APIs for TanStack findings. Run the suite after every step.
   Stop on any failure, revert the failed step, fix it, and rerun before continuing.

Require compliance with all documented policies. Honor conflicting policies and document the constraint on the step. Escalate irreconcilable conflicts
for developer review. Leave drafting, review, user iteration, and writing to `feature-planning`.
