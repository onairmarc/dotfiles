# Simplicity First

Prefer the simplest implementation that satisfies the requirement; avoid abstraction layers, interfaces, and configuration knobs that exist for hypothetical
future flexibility.

A pattern that adds an interface, a factory, and a registration binding to support "a future second implementation" that never arrives is pure cost — extra
files to grep through, extra indirection at every call site, and an extra place to keep documentation in sync. Three similar lines beat a premature abstraction.
When the second implementation actually arrives, the abstraction is easy to extract; before then, it is a tax.

**Rules:**

- Do not introduce an interface with a single implementation unless mocking it is the explicit goal.
- Do not introduce a configuration flag for behavior that has only one production value.
- Do not introduce a fallback, compatibility shim, or default branch for cases that cannot occur.
- Add an abstraction only when it protects a real boundary or makes the code clearer; do not extract solely for a hypothetical future caller.
- Delete dead code rather than commenting it out. Version control remembers.
- A bug fix does not need surrounding refactor or cleanup; keep the diff scoped to what was asked.

> Severity for plan review: **WARN**.
