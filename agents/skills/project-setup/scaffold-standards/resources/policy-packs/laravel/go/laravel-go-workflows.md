# Laravel Go durable workflows

Keep workflow execution replay-safe and preserve compatibility with runs already in flight.

A workflow's `Handle` runs from the beginning on each advance. The framework matches saved results to named steps, so side effects outside steps and careless
changes to step names can repeat work or break a running workflow.

**Rules:**

- Put I/O and nondeterministic values inside workflow steps. Branch on workflow fields and results from steps, sleeps, or waits.
- Give steps and sleeps distinct names, and use each wait token once. Run parallel steps through the workflow's `run.Go` mechanism and join them before sleeping
  or creating a token.
- Do not defer a once-only side effect in `Handle`; deferred functions also run when an advance suspends.
- Keep side effects safe to retry, including when the effect succeeds but the step result is not saved.
- Treat step names and saved result types as persisted contracts. Renaming a side-effecting step can run it again; changing a result type can break decoding.
  For an incompatible flow change, retain the old workflow until its active runs finish and introduce a new type.
- Test replay, failures, and suspension or resumption using the testing tools available in the installed version.
- {{GEN:identify the project's workflow registration, store, queue connection, and version-matched testing APIs.}}

**Example:**

Keep a step named `send welcome` under that name while runs are active. If its behavior must change incompatibly, introduce a new workflow type and let the
existing runs finish under their original implementation.

> Severity for plan review: **WARN**.
