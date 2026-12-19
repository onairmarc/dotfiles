---
name: react-optimization
description: Audit React performance using installed Vercel or Inertia rules. Return findings with --audit-only or a phased optimization plan.
---

# React optimization

Use `planning-commons/discovery.md` from the resolved skills directory. Follow [reference.md](reference.md) with bounded `read` calls for these inclusive
lines. Include uncertain matches and recheck if scope changes. Never implement optimizations.

1. Read 6–74 and 91–218 for input, classification, rule selection, and shared checks. Before rule selection read 75–90 unless `--audit-only`.
   Apply React's own sibling PHP and library detection. Run the required Inertia inventory before applicable tables, even in audit-only mode.
2. Load selected tables together: Vercel waterfalls 219–228 and client 240–248, plus server 229–239 for Next.js. For Inertia use 249–294 subject to
   Step 1.6's host exclusions. Preserve the page and layout walk.
3. Read 295–359 for the full findings summary. Return it for `--audit-only`, including prop decisions for the caller.
4. Planning only: read 360–end with `planning-commons/optimization-handoff.md`. Apply the full handoff once. Keep the Phase 0 hard stop.
