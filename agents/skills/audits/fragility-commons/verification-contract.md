# Fragility verification contract

Review the requested branch changes and directly affected call paths. Identify the requested outcome, acceptance criteria, implemented changes, and relevant
call paths. Apply the change-scoped relevance gate in `change-relevance.md`; inspection of a caller or callee does not make an unrelated pre-existing failure
eligible for remediation.

The verification confirms:

- Each material remediated finding has its required behavior and proportionate verification.
- Simplified flows handle material, likely failure paths; reasonable residual risks are recorded.

When verification finds a material problem, make the smallest in-scope fix and run checks proportional to the risk. If remediation requires a user decision,
stop and ask that decision directly.
