# Retry procedure

Enter this procedure after a failed, incomplete, empty, or erroneous sub-agent result, including an internal tool error or missing completion block. Preserve
the raw result and completed work. Keep the sub-plan incomplete while retries remain.

1. Apply the automatic retry policy in `agent-instructions.md`. Give a concise progress update when useful, accurately stating whether changes were written.
2. Resume the same agent when possible, or launch a replacement for the same sub-plan. Read and fill `retry-prompt.md`, including the complete numbered checklist,
   failure evidence, status of each item, and an adapted approach. For a report-only failure, recover and verify missing evidence without reimplementing or
   rerunning successful work without a verification reason.
3. Evaluate the retry using the same completion checks in Step 3c. Retry implementation sub-plans sequentially until they pass or the user cancels. Limit each
   terminal audit to five total attempts, counting the first; after exhaustion record it as failed and proceed to the next audit or final report.
4. If progress needs a genuine user decision, broader scope, destructive action, or new permission, ask for that specific blocker, not permission to retry.
   Preserve the plan directory while blocked.

For audit retries, carry forward a concrete coverage ledger: reviewed paths or subsystem boundaries, evidence-backed skips, accepted findings, and exact
remaining work. Record each completed batch before context can be lost. A no-finding review is valid when the audit's coverage and lens criteria are met; do not
ask an agent to invent a simplification or retrace completed work. If a retry makes no progress or cannot recover its coverage record, change the approach or
replace the agent with a bounded, self-contained assignment for the same sub-plan. Do not claim missing evidence as a pass.
