---
name: cs-optimization
description: Audit C# and .NET performance, including EF Core, async, allocations, and semantic hot paths. Return findings with --audit-only or a phased plan.
---

# C# optimization

Use `planning-commons/discovery.md` from the resolved skills directory. Follow [reference.md](reference.md) with bounded `read` calls for these inclusive
lines. Never implement optimizations.

1. Read 6–69 for input and project detection. Load standards 70–86 unless `--audit-only`.
2. Read 87–109 and 119–228 for mandatory semantic and syntactic checks. Include persistence 110–118 whenever EF Core use is possible, including indirect
   dependencies and uncertain matches. Recheck applicability while tracing callers, base classes, registrations, and handlers.
3. Read 229–291 for the complete summary. Return it for `--audit-only`.
4. Planning only: read 292–end with `planning-commons/optimization-handoff.md`. Apply the full handoff once. Keep the Phase 0 hard stop.
