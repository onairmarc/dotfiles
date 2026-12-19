---
name: laravel-optimization
description: Audit Laravel applications and Composer modules for query, observer, caching, routing, and architecture issues and produce a phased plan.
---

# Laravel optimization

Use `planning-commons/discovery.md` from the resolved skills directory. Follow [reference.md](reference.md) with bounded `read` calls for these inclusive
lines. Never implement optimizations.

1. Read 6–118 and 139–149 for input, discovery, general checks, and architecture. Check for schema-wide migration roots even outside the module.
2. Include 119–132 for migrations, 133–138 for routing, and 150–184 for potential singleton candidates. Include uncertain cases and recheck as scope
   changes. Preserve confidence labels and binding questions.
3. Read 185–227 for reporting. Keep constraint findings separate. For `--audit-only` return the complete findings without invoking editing skills.
4. Planning only: read 228–end. Pass discovery facts with the full applicable report. Keep the Phase 0 hard stop.
