# Coding Policies

This document is the **index** of the coding policies and conventions enforced across **{{PROJECT_NAME}}**. Each policy lives in its own file under
[`policies/`](./policies/) so an agent (or a human) can load only the policy relevant to the task at hand rather than the whole rule set. Each policy file is
the source of truth for its rule and carries its own statement, rationale, rules, and worked example.

The concrete rules are written for **{{PRIMARY_LANGUAGE}}** on **{{STACK}}**.

Policies are tagged `BLOCK` (a plan that violates the policy must not proceed without an explicit override) or `WARN` (the planner must surface the conflict for
human review). A policy that expressly forbids an override takes precedence over the general `BLOCK` definition.

## Mandatory policies (always read)

The policies below are **mandatory reading for every task**, regardless of whether the agent believes them relevant. Load and apply them before selecting any
task-specific policies from the tables further down. These override the "load only what your change touches" guidance in the next section — they always apply.

| Policy                                             | Why it is mandatory                                                               |
|----------------------------------------------------|-----------------------------------------------------------------------------------|
| [Code Comments](./policies/code-comments.md)       | Every code edit either writes, keeps, or removes comments.                        |
| [Code Style](./policies/code-style.md)             | Every code edit produces styled output that must match the project's formatter.   |
| [Simplicity First](./policies/simplicity-first.md) | Every design decision must justify complexity before adding it.                   |
| [Version Control](./policies/version-control.md)   | Every task ends in a branch and commit that must follow the repository's rules.   |
| [Documentation](./policies/documentation.md)       | Every task must keep agent guidance, technical docs, and project terms accurate.  |

{{GEN:append a linked row for each written policy an adopted pack manifest marks as mandatory reading. Use the reason from the manifest. Omit this block if none apply.}}

{{GEN:append one row for each additional cross-cutting policy the user selected as mandatory during the interview. Only include policies scaffolded in this run and similar in scope to the five fixed policies, such as Static Analysis, Formatter Authority, Naming and Casing, Strong Typing, Testing, or Dependency Licensing. Do not include conditional, domain-specific, or framework-pack policies in this selection. If the user selected none, remove this block without adding a replacement.}}

## How to use this index

Find the row that matches what you are about to change, open that one policy file, and read it before writing code. You do not need to load every policy — load
the ones your change touches. The root [`AGENTS.md`](../../AGENTS.md) "Reference Files" table routes here; this page routes to the individual policy files.

Terminology used throughout: [`glossary.md`](glossary.md).

Some policies bundle a full reference alongside their rules: [Structured Logging](./policies/structured-logging.md) carries the write-side logging contract and
the read-side diagnostic playbook.
{{GEN:if `module-isolation.md` was written, extend the sentence above to name it as carrying the cross-module reach model and the published-surface working list; drop the clause entirely if that policy was not written.}}

## Code style, structure, and language

| Policy                                                                     | Summary                                                                                               | Severity |
|----------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|----------|
| [Code Style](./policies/code-style.md)                                     | {{GEN:one-line summary of the code-style policy naming the project's formatter and its config file.}} | BLOCK    |
| [Code Comments](./policies/code-comments.md)                               | Comments explain why something odd is the way it is, never what the code does.                        | BLOCK    |
| [Static Analysis](./policies/static-analysis.md)                           | `{{STATIC_ANALYSIS_TOOL}}` runs clean; fix findings at the root cause, never suppress them.           | BLOCK    |
| [Formatter Authority](./policies/formatter-authority.md)                   | CI owns formatting and style linting; agents never run `{{FORMAT_COMMAND}}`, `--check` included.      | BLOCK    |
| [Naming and Casing](./policies/naming-and-casing.md)                       | {{GEN:one-line summary of the language's casing rules as fixed by this project.}}                     | BLOCK    |
| [Simplicity First](./policies/simplicity-first.md)                         | Simplest implementation that works; no speculative abstraction, flags, or shims.                      | WARN     |
| [Canonical methods](./policies/canonical-methods.md)                       | One owner per domain and one operation per task; preserve required redundancy and failover.           | BLOCK    |
| [Forwarding and compatibility](./policies/forwarding-and-compatibility.md) | Prefer direct calls; keep entry points that own behavior, boundaries, or supported contracts.         | WARN     |
| [No Magic Values](./policies/no-magic-values.md)                           | Domain values (status, type, role, channel) live in an enum or named constant, never inline.          | WARN     |
| [Strong Typing](./policies/strong-typing.md)                               | Explicit declared types everywhere; no loosely-keyed maps as a data-transfer shape.                   | BLOCK    |

## Data, configuration, and transfer shapes

| Policy                                                       | Summary                                                                                      | Severity |
|--------------------------------------------------------------|----------------------------------------------------------------------------------------------|----------|
| [Data Transfer Objects](./policies/data-transfer-objects.md) | Typed transfer shapes at serialization boundaries; declarative field lists.                  | WARN     |
| [Configuration Access](./policies/configuration-access.md)   | Environment variables are read only at the configuration layer; app code reads typed config. | BLOCK    |
| [Typed Config Objects](./policies/typed-config-objects.md)   | Config objects load values into typed properties once, not per-read getters.                 | BLOCK    |

## Logging, errors, and validation

| Policy                                                 | Summary                                                                                               | Severity |
|--------------------------------------------------------|-------------------------------------------------------------------------------------------------------|----------|
| [Structured Logging](./policies/structured-logging.md) | Static message template plus typed context; no stdout debug output in committed code.                 | BLOCK    |
| [Error Handling](./policies/error-handling.md)         | Errors are for exceptional cases; catch narrowly, never swallow; expected outcomes are return values. | BLOCK    |
| [Input Validation](./policies/input-validation.md)     | Validate once at the boundary; internal callees assume validated input.                               | WARN     |

## Concurrency and background work

| Policy                                                  | Summary                                                                                                          | Severity |
|---------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|----------|
| [Concurrency Guards](./policies/concurrency-guards.md)  | Scope distributed locks to the entity when workers in different processes need mutual exclusion.                 | WARN     |

## Testing and documentation

| Policy                                                         | Summary                                                                                                                                                      | Severity |
|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|
| [Testing](./policies/testing.md)                               | Every behavioral change ships {{TEST_FRAMEWORK}} coverage; prefer data-driven tests for one contract with multiple inputs.                                   | BLOCK    |
| [Test suite performance](./policies/test-suite-performance.md) | Avoid repeated expensive setup; use the lightest harness that exercises the behavior under test.                                                             | BLOCK    |
| [Test Data Factories](./policies/test-data-factories.md)       | Test data comes from the shared factory/builder surface, not bespoke per-file helpers.                                                                       | BLOCK    |
| [Test Helper Classes](./policies/test-helper-classes.md)       | Shared test logic lives on named helper types, never as file-level globals.                                                                                  | BLOCK    |
| [Documentation](./policies/documentation.md)                   | Every change ships the doc and glossary updates that keep the standards accurate.                                                                            | BLOCK    |

## Project workflow

| Policy                                                      | Summary                                                                                                                            | Severity |
|-------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|----------|
| [Dependency Licensing](./policies/dependency-licensing.md)  | Encore Digital Group packages are exempt. Classify third-party licenses; record required approvals and halt on forbidden licenses. | BLOCK    |
| [Dependencies](./policies/dependencies.md)                  | A new third-party dependency is a justified decision, not a reflex.                                                                | WARN     |
| [Version Control](./policies/version-control.md)            | Branch off `{{DEFAULT_BRANCH}}`; focused commits that message the *why*.                                                           | WARN     |

{{GEN:append one table section per additional policy group this project actually received. This covers every Tier 2 conditional policy that gated in — data access, schema migrations, module isolation (its own section, "Modules and boundaries"), background jobs, cache key naming, immutable value types, frontend component testing, type sealing, authorization identifier naming — and every framework-pack policy that was copied in. No Tier 2 policy is pre-listed above, so each one that landed needs a row written here. Each row follows the same shape: linked title, one-line summary, BLOCK/WARN severity matching that file's footer. Remove any row above whose policy file was not written.}}
