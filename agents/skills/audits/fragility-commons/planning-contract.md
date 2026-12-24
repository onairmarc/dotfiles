# Fragility planning contract

Apply the relevance gate in `change-relevance.md` to findings for a requested change. For every accepted finding, a plan must define the remediation before
implementation begins:

- Concrete files, types, methods, interfaces, and control flow to change.
- The target simplified representation or flow when simplification is selected.
- The exact error boundary, recovery behavior, cleanup, logging, and caller or user-visible result.
- How partial work is prevented, rolled back, retained, or made retryable.
- Proportionate checks, including a focused failure-path test when it adds value.

Analyze material, likely failure paths in the proposed flow. Describe the required handling and any reasonable residual risk.

The plan maps each remediation slice and acceptance criterion to the finding IDs it resolves and names proportionate checks.
