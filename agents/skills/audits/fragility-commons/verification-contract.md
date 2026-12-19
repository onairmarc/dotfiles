# Fragility verification contract

Review the requested branch changes and directly affected call paths. Identify the requested outcome, acceptance criteria, implemented changes, and relevant
call paths. Apply the change-scoped relevance gate in `change-relevance.md`; inspection of a caller or callee does not make an unrelated pre-existing failure
eligible for remediation.

The verification confirms:

- Each remediated finding has its required behavior and focused test coverage.
- Simplified flows still handle every proved error path.
- No eligible proved fragility finding remains in changed code or directly affected callers and callees.

When verification finds a problem, remediate every accepted finding in the current work. Add or update focused failure-path tests, run the affected scoped test
suite, and repeat verification until no eligible proved finding remains. If remediation requires a user decision, stop and ask that decision directly.
