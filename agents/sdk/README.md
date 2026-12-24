# Skill SDK

This directory contains the deterministic TypeScript helpers used by the skills in `agents/skills`. Import `index.ts` for the namespaced API, or import
an individual module. Use `bun agents/sdk/cli.ts --help` for the Commander application and its commands. Individual module entry points remain compatibility
shims for existing callers.

| Module | Purpose |
| --- | --- |
| `inventory.ts` | Discover skill metadata. |
| `discovery.ts` | Inventory skill files and candidate Markdown links. |
| `plans.ts` | Build, validate, and inspect split plans and assignments. |
| `plan-execution.ts` | Check the current branch and Qlty prerequisites without changing the repository. |
| `plan-execution-state.ts` | Parse reports, render instructions, and check retry and completion records. |
| `plan-snapshot.ts` | Capture and compare Git working-tree snapshots. |
| `scaffold.ts` | Render and validate standards templates. |
| `dependencies.ts` | Build Composer dependency graphs and upgrade tiers. |
| `test-inventory.ts` | Match candidate test paths against existing and changed files. |

Planning and scaffold helpers read their canonical templates from the corresponding skill directories. The SDK and `agents/skills` must remain in the same
repository, with the root dependencies installed. Use the `ai` shell function to invoke the CLI from any working directory. The skill instructions retain manual
fallbacks when the function, SDK, its dependencies, or Bun are unavailable.

The `plans` commands `parse-result`, `retry-gate`, `completion`, and `instructions` accept a file path or `-` for stdin. `retry-gate` takes a chronological JSON
array of `failed` and `passed` strings. `completion` takes `{"inventory":["01-example.md"],"records":{"01-example.md":"done"}}`; accepted statuses are `done`,
`verified_complete`, `pending`, `partial`, and `failed`. `instructions` takes a `conventions` string, a `guardrails` array of objects with `path`, `trigger`,
and `rule` strings, and a `qlty` boolean. The caller owns evidence validation and deletion decisions; these commands check supplied records, not whether the
records are true.

`plans snapshot <directory>` returns JSON for staged, unstaged, and untracked paths, including working-file content digests and index entries.
`plans compare-snapshots <before-file> <after-file>` compares two captured JSON files. Neither command attributes changes to an agent, inspects ignored files,
or recursively captures submodule contents.

Run `bun test agents/sdk` from the repository root to verify the SDK and its skill integrations.
