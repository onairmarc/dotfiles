---
name: react-optimization
description: Audit React performance using installed Vercel or Inertia rules, or a labeled fallback. Return findings with --audit-only or a phased optimization plan.
---

# React optimization

Use `planning-commons/discovery.md` from the resolved skills directory. Follow [reference.md](reference.md) with bounded `read` calls for these inclusive
lines. Include uncertain matches and recheck if scope changes. Never implement optimizations.

1. Read 6–73 and 90–213 for input, classification, rule selection, and shared checks. Before rule selection read 74–89 unless `--audit-only`.
   Apply React's own sibling PHP and library detection. Run the required Inertia inventory before applicable tables, even in audit-only mode.
2. Load selected tables together: Vercel waterfalls 214–223 and client 235–243, plus server 224–234 for Next.js. For Inertia use 244–289 subject to
   Step 1.6's host exclusions. Preserve the page and layout walk.
3. Read 290–354 for the full findings summary. Return it for `--audit-only`, including prop decisions for the caller.
4. Planning only: read 355–end with `planning-commons/optimization-handoff.md`. Apply the full handoff once. Keep the Phase 0 hard stop.
