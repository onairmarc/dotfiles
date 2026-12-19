---
name: no-db-constraints
description: Remove Laravel foreign key and unique constraints from plans or application code while preserving application-level enforcement.
---

# Constraint removal

Follow [reference.md](reference.md) using bounded `read` calls for these inclusive lines:

1. Read 6–108 and 356–end for mandatory rules, preflight, and scope confirmation. Respect the standalone flag and production migration decisions.
2. For plans read 109–127. For application changes read 128–320. For mixed scope use both in order. Resolve uncertain migration status before edits.
3. Read 321–355 for verification and reporting. Keep focused tests and static analysis for application changes.
