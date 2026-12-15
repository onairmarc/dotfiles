# Retry procedure

Enter this procedure after a failed, incomplete, empty, or erroneous sub-agent result, including an internal tool error or missing completion block. Preserve
the raw result and completed work. Keep the sub-plan incomplete while retries remain.

1. Apply the automatic retry policy in `agent-instructions.md`. Give a concise progress update when useful, accurately stating whether changes were written.
2. After two consecutive failed attempts on the same sub-plan, diagnose before dispatching another attempt. Repeat this diagnosis after each further failure.
   Compare the attempts' results, available agent transcripts or tool records, and working-tree changes against their pre-dispatch states and the remaining
   checklist. Identify the last action reached, any concrete error or blocker, and what changed or was verified. If the cause is unclear and the agent can be
   resumed, ask it why it stopped and what prevented its next action; inspect its response against the available evidence. Distinguish a reported tool or
   permission error from an unexplained stop; do not infer an error from missing output or lack of changes.
3. Record the evidence, cause or unresolved uncertainty, and the next incomplete action. If no blocker is confirmed, dispatch an implementation retry after the
   diagnostic exchange: a diagnosis-only response is not the retry. The next action may be the same approach previously proposed; no new approach is required.
   If the work is large or the agent stops after inspection, direct it to begin with a concrete, bounded part of the same sub-plan, then continue through the
   remaining checklist. Resume the agent or use a replacement based on the evidence. Fill `retry-prompt.md` with the checklist, evidence, item statuses, and next
   action. For a report-only failure, recover and verify missing evidence without reimplementing or rerunning successful work without a verification reason.
4. Evaluate the retry using Step 3c and dispatch the next attempt if the sub-plan remains incomplete and no confirmed blocker prevents progress. Preserve
   intermediate changes and use them as the starting point for the next attempt. Limit each terminal audit to five total attempts, counting the first; after
   exhaustion record it as failed and proceed to the next audit or final report. A diagnostic exchange is not an implementation attempt.
5. Stop implementation only on user cancellation or a confirmed blocker that prevents further in-scope work. Report the evidence, attempts, and remaining work;
   preserve the plan directory and changes. Uncertainty, task size, an agent's voluntary stop, or the lack of a new approach is not a confirmed blocker.
   If the blocker needs a user decision, broader scope, destructive action, or new permission, ask for that specific decision, not permission to retry.

For audit retries, carry forward a concrete coverage ledger: reviewed paths or subsystem boundaries, evidence-backed skips, accepted findings, and exact
remaining work. Record each completed batch before context can be lost. A no-finding review is valid when the audit's coverage and lens criteria are met; do not
ask an agent to invent a simplification or retrace completed work. If a retry makes no progress or cannot recover its coverage record, change the approach or
replace the agent with a bounded, self-contained assignment for the same sub-plan. Do not claim missing evidence as a pass.
