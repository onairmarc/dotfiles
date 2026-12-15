# Retry procedure

Enter this procedure after a failed, incomplete, empty, or erroneous sub-agent result, including an internal tool error or missing completion block. Preserve
the raw result and completed work. Keep the sub-plan incomplete while retries remain.

1. Apply the automatic retry policy in `agent-instructions.md`. Give a concise progress update when useful, accurately stating whether changes were written.
2. After two consecutive failed attempts on the same sub-plan, diagnose before dispatching another attempt. Repeat this diagnosis after each further failure.
   Compare the attempts' results, available agent transcripts or tool records, and working-tree changes against their pre-dispatch states and the remaining
   checklist. Identify the last action reached, any concrete error or blocker, and what changed or was verified. If the cause is unclear and the agent can be
   resumed, ask it why it stopped and what prevented its next action; inspect its response against the available evidence. Distinguish a reported tool or
   permission error from an unexplained stop; do not infer an error from missing output or lack of changes.
3. Record the evidence, cause or unresolved uncertainty, and a specific next action that addresses it. Resume the same agent or launch a replacement for the
   same sub-plan, choosing the approach based on the diagnosis. Read and fill `retry-prompt.md` with the complete numbered checklist, evidence, status of each
   item, and adapted approach. Require implementation or verification evidence, or a specific blocker with supporting evidence. For a report-only failure,
   recover and verify missing evidence without reimplementing or rerunning successful work without a verification reason.
4. Evaluate the retry using the same completion checks in Step 3c. Retry implementation sub-plans sequentially until they pass, the user cancels, or diagnosis
   cannot identify an actionable next step. Limit each terminal audit to five total attempts, counting the first; after exhaustion record it as failed and proceed
   to the next audit or final report. A diagnostic exchange is not an implementation attempt.
5. If diagnosis cannot identify an actionable next step, stop execution and report the attempts, evidence, uncertainty, and remaining work; preserve the plan
   directory and existing changes. Do not claim an unverified permission or tool blocker. If progress needs a genuine user decision, broader scope, destructive
   action, or new permission, ask for that specific blocker, not permission to retry.

For audit retries, carry forward a concrete coverage ledger: reviewed paths or subsystem boundaries, evidence-backed skips, accepted findings, and exact
remaining work. Record each completed batch before context can be lost. A no-finding review is valid when the audit's coverage and lens criteria are met; do not
ask an agent to invent a simplification or retrace completed work. If a retry makes no progress or cannot recover its coverage record, change the approach or
replace the agent with a bounded, self-contained assignment for the same sub-plan. Do not claim missing evidence as a pass.
