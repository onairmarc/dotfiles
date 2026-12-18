# Retry procedure

Enter this procedure after a failed, incomplete, empty, or erroneous sub-agent result, including an internal tool error or missing completion block. Preserve
the raw result and completed work. Keep the sub-plan incomplete while retries remain.

1. Apply the automatic retry policy in `agent-instructions.md`. Give a concise progress update when useful, accurately stating whether changes were written.
2. After two consecutive failed attempts on the same sub-plan, diagnose before dispatching another attempt; repeat after each further failure. Compare the
   attempts' results, available agent transcripts or tool records, and working-tree changes against their pre-dispatch states and the remaining checklist. Record
   the last action reached, concrete errors or blockers, verified work, and remaining uncertainty. Distinguish a reported tool or permission error from an
   unexplained stop; do not infer an error from missing output or lack of changes.
3. Select one prompt: `retry-prompt.md` for a whole-sub-plan retry, `retry-focused-prompt.md` for a bounded checkpoint when work is large or an agent stopped
   before acting, or `retry-report-prompt.md` when only completion evidence is missing. Fill the selected template and send it in full. For a whole-sub-plan retry,
   also insert `common-prompt.md`. For a focused or report-only retry, include only the immediate task's contracts, relevant evidence, and verification; keep the
   complete checklist in the orchestration ledger. Resume the agent or use a replacement based on the evidence.
4. If an unexplained stop needs clarification and the agent can be resumed, include diagnosis in the selected implementation retry itself. The agent must
   investigate the stop and continue the assigned work in the same dispatch unless it confirms a blocker. Do not send a diagnosis-only assignment that prohibits
   implementation. If a diagnosis-only response already exists, use its evidence and dispatch the implementation retry.
5. Evaluate each checkpoint's evidence against its prompt and Step 3c. Update the full ledger and dispatch remaining work within the current sub-plan; independent
   checkpoints may run concurrently under Step 3a's swarm rules. Checkpoint success does not complete the sub-plan. Wait for all agents, integrate their work, and
   accept the sub-plan only after every acceptance criterion and required verification has current evidence against the combined state. Preserve intermediate
   changes. Limit each terminal audit to five total attempts, counting each dispatched audit attempt, including concurrent ones; after exhaustion record it as
   failed and proceed to the next audit or final report. A combined diagnosis-and-continue dispatch counts as an attempt.
6. Stop implementation only on user cancellation or a confirmed blocker that prevents further in-scope work. Report the evidence, attempts, and remaining work;
   preserve the plan directory and changes. Uncertainty, task size, an agent's voluntary stop, or the lack of a new approach is not a confirmed blocker. If the
   blocker needs a user decision, broader scope, destructive action, or new permission, ask for that specific decision, not permission to retry.

For audit retries, carry forward a concrete coverage ledger: reviewed paths or subsystem boundaries, evidence-backed skips, accepted findings, and exact
remaining work. Record each completed batch before context can be lost. A no-finding review is valid when the audit's coverage and lens criteria are met; do not
ask an agent to invent a simplification or retrace completed work. If a retry makes no progress or cannot recover its coverage record, change the approach or
replace the agent with a bounded, self-contained assignment for the same sub-plan. Do not claim missing evidence as a pass.
