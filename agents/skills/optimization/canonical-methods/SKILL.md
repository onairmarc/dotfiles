---
name: canonical-methods
description: Audit and consolidate competing implementations of the same domain operation. Use when callers repeat a rule or multiple modules claim the same decision.
---

# Audit canonical methods

Use the `change-audit` workflow with the review brief below in place of its general simplification brief. Load that skill for its change-set discovery, subsystem
inventory, bounded reviews, validation, audit-the-audit pass, and verification. Keep every pass focused on domain ownership.

Default to files changed on the branch. If the user names a different scope, inventory that scope instead. Read callers and competing implementations outside the
edit boundary for evidence. Report in the conversation unless the user asks for a file. For a findings-only request, stop after validating and ranking findings.

## Trace a decision to its owner

1. **Name the task in domain terms.** For each subsystem, identify what callers ask it to decide or change. Search by outcome: a refund issued, a balance adjusted,
   or a state transition allowed. Differently named handlers can do the same work; identical arithmetic in two domains can serve different rules.
2. **Find where a rule change would land.** Trace each entry point through its callees to the decision and its effects. Read callers, registrations, tests, and
   published contracts. Would changing one rule require editing both bodies? Two entry points that already delegate to one owner are not competing implementations.
3. **Establish the contract before merging.** Compare preconditions, results, errors, writes, events, transaction boundaries, and retry behavior. Use contracts
   and tests to distinguish an intentional difference from drift. If two paths disagree and the intended outcome is unknown, surface the decision via `question`
   before changing behavior.
4. **Identify the owner and test its reach.** Prefer the module that owns the relevant state and invariants. Name its canonical operation and show how each caller
   can reach it through a supported boundary. Keep caller-specific translation at the edge. A shared helper that still leaves two modules deciding the rule does
   not resolve competing ownership.
5. **Check what must survive a failure.** Trace replicas, standby workers, retry paths, and fallback providers. Name the failure each covers and verify the proposed
   change still works during that failure. Keep independent mechanisms needed for availability under the owner's contract; never replace them with a dependency on
   the component they must survive.

## Validate, apply, and verify

Record file and line evidence for each competing implementation, the owner, the caller migration, and the checks that prove equivalent behavior. Record an explicit
skip for distinct contracts, required redundancy, or a subsystem with no competing owner. During the `change-audit` validation passes, challenge each finding with
a caller or failure scenario that might require the paths to stay separate. Group all copies of one rule into one finding.

For each accepted fix, route callers through the owner and remove the duplicate decision. Preserve supported interfaces and the behavior their tests assert. If
the migration needs edits outside the agreed scope, surface that dependency before applying a partial fix.

Search again for the decision by outcome. Verify each affected entry point, including retries or failover when touched. Run each touched module's tests separately
and static analysis after each fix and again at completion. Report which operation now owns each rule, which independent paths remain and why, and the checks run.
