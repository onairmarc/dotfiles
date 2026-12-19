---
name: avalonia-optimization
description: Audit Avalonia UI performance alongside general C# performance and produce a phased optimization plan.
---

# Avalonia optimization

Use `planning-commons/discovery.md` from the resolved skills directory. Follow [reference.md](reference.md) with bounded `read` calls for these inclusive
lines. Never implement optimizations.

1. Read 6–80 for input, classification, and standards. When permitted start one read-only `cs-optimization` task with the same path, `--audit-only`,
   original extra context, and scoped discovery facts. Investigate Avalonia concurrently. Otherwise run C# at the join.
2. Read 81–141 for general checks. Include 142–152 when AXAML, styles, or resource dictionaries may apply, including uncertain and code-defined cases.
3. Read 153–220 for results and join. Wait for complete results from both audits. For `--audit-only` return the merged report.
4. Planning only: read 221–end. Pass discovery facts and the full merged report to `feature-planning` once. Keep the Phase 0 hard stop.
