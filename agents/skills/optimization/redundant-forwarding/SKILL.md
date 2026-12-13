---
name: redundant-forwarding
description: Find and remove redundant pass-through wrappers, aliases, and compatibility overloads. Migrate their callers and verify the cleanup.
---

# Remove redundant forwarding

Audit the requested path, or the current project if no path is given. Implement confirmed removals by default. A findings-only request uses the same review and
pre-edit checks, then stops before implementation.

## Establish coverage

Load `audit-commons`. Read the named references below from that skill's directory at the step that uses them.

1. Enumerate the files in scope before searching for wrappers. Group them by subsystem using `inventory.md`. Account for excluded files, including generated
   output; check generated consumers when tracing a candidate. Compare against the starting working tree so unrelated user edits stay intact.
2. Keep the inventory, findings, skips, and verification results in a working scratchpad. Report in the conversation unless the user requests a file.
3. Review each subsystem within its own boundary. Use the dispatch rules and evidence fields from `worker-brief.md` where workers are available; otherwise do the
   bounded reviews directly. Use the forwarding checks below as the review brief. Account for every candidate rather than stopping at the general brief's two
   findings.

## Trace each candidate

1. **Find duplicate ways to call an operation.** Look for local aliases of shared helpers, methods that relay a call to a collaborator, and old call shapes that
   forward to a replacement. Include renamed exports, constructors, and options accepted but ignored. Treat a short body as a search lead.
2. **Read through to the behavior.** Follow each hop to the implementation. Compare inputs, defaults, results, errors, cancellation, and side effects. Check who
   owns each decision. An overload that selects a meaningful default differs from one that discards the caller's choice.
3. **Account for consumers.** Find references to the specific name and call shape. Read production callers and tests, including what the tests assert. Check
   indirect uses such as callback registration, generated bindings, configuration, and protocol names. For an exported entry point, check the published contract
   and support policy: a repository search cannot rule out independently deployed callers.
4. **Try the direct call on paper.** Name the exact replacement at each caller. Can the caller already reach it through an allowed dependency? Would it perform the
   same work, in the same order, including evaluating arguments with side effects? Would it still dispatch to the same implementation and propagate failures the
   same way? If a direct call would expose private state, bypass a module boundary, or break a supported signature, identify what the wrapper protects and keep it.

Record the verdict, exact file and line evidence, unnecessary call path, direct replacement, affected callers and interfaces, regression risks, required checks,
and confidence. A skip needs a concrete reason, including when a reviewed subsystem has no candidates.

## Audit the audit before editing

1. Follow the validation and synthesis pass in `validation.md`. Reopen the current source independently of the discovery notes. For each proposed removal, try to
   find a caller, contract, or observable behavior that would make the direct call wrong. Reject or narrow the finding if the evidence changes the verdict.
2. Apply `workflow-lenses.md` once per subsystem. Record a finding or explicit skip for each lens. Keep the questions about diagnosis, deletion, and simplicity
   scoped to what the proposed forwarding changes affect.
3. Run the fresh audit-the-audit passes in `validation.md`: reconcile coverage against the original file list, merge duplicates under one owner, challenge
   materiality, check every finding's evidence fields, and rank the remaining fixes by impact, confidence, effort, blast radius, and prerequisites. Group a
   forwarding chain into one fix when its callers migrate together.
4. Add a separate inventory row for each missed boundary and review it. Recheck the affected findings and repeat the passes until every row has a supported verdict
   and the implementation order respects dependencies. If a contract is unresolved, record what is unknown and keep the entry point. In findings-only mode, report
   the verified replacements, skips, open questions, and proposed checks here.

## Apply and verify each cleanup

1. Take accepted findings in dependency order. Recheck the traced call path against the current tree if an earlier fix touched it.
2. Migrate all affected callers, including tests and registrations, to the verified replacement. Preserve the behavior the tests assert. Remove the redundant entry
   point in the same change. Limit edits outside the requested path to the references that must migrate, and respect any explicit edit boundary.
3. Search again for the removed name or call shape, including indirect references. After each fix, run each touched module's test suite separately and run static
   analysis. Fix failures at their source and rerun the checks. Record the actual commands and outcomes beside the finding.

## Verify completion

Compare the final diff with the starting tree. Check for stale references, weakened assertions, and unrelated edits. After the last fix, rerun each touched
module's suite separately and run static analysis. Reconcile the diff and check results with the inventory: every subsystem reviewed, every accepted removal
applied and verified, and every skip explained. If a required check failed or could not run, report verification as incomplete and name the blocker.

Report the entry points removed, where their callers now go, the checks run, and any unresolved contract decisions. If no candidate qualified, summarize
coverage and why the candidates were kept.
