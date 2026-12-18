# Laravel Go migrations

Ship schema changes as registered, forward-only migrations with a tested recovery path.

Laravel Go records migration names and runs each migration once. Editing or renaming one that has run can leave databases with different schemas or cause it to
run again. The framework has no down migration, so recovery needs a new forward migration and an explicit deployment plan.

**Rules:**

- Use the project's migration tooling for schema changes; do not change a shared environment's schema by hand.
- Once a migration has merged, do not edit or rename it. Add and register a new migration for later changes.
- Plan how to recover from a failed deployment with a forward correction, including data preservation and application/schema compatibility. Test that path.
- Keep data moves separate from schema shape changes. When altering a column, verify which attributes the installed schema builder preserves and explicitly
  preserve the ones the new definition needs.
- Register each migration in the application's migration list. Pass the migration's context to database and schema calls so they use its connection and
  transaction.
- Account for the target database's DDL transaction behavior. A migration without an automatic transaction must tolerate a retry after partial completion.
- {{GEN:identify the project's migration creation command, registration list, supported database engines, and its decisions on constraints, indexes, and
  deployment sequencing. Verify the installed Laravel Go documentation.}}

**Example:**

If a deployed migration creates the wrong column, leave it registered under its original name. Add a new migration that corrects the column, register it, and
test both the upgrade and the forward recovery on the supported database.

> Severity for plan review: **WARN**.
