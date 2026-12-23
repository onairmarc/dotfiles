# Skill SDK

This directory contains the deterministic TypeScript helpers used by the skills in `agents/skills`. Import `index.ts` for the namespaced API, or import
an individual module. Each module also supports the Bun command documented by its calling skill.

| Module | Purpose |
| --- | --- |
| `inventory.ts` | Discover skill metadata. |
| `discovery.ts` | Inventory skill files and candidate Markdown links. |
| `plans.ts` | Build, validate, and inspect split plans and assignments. |
| `scaffold.ts` | Render and validate standards templates. |
| `dependencies.ts` | Build Composer dependency graphs and upgrade tiers. |
| `test-inventory.ts` | Match candidate test paths against existing and changed files. |

Planning and scaffold helpers read their canonical templates from the corresponding skill directories. The SDK and `agents/skills` must remain in the same
repository. Resolve the SDK from an installed skill's physical directory, not the calling project's working directory. The skill instructions show the
command and retain manual fallbacks when the SDK or Bun is unavailable.

Run `bun test tools/ai_setup` from the repository root to verify the SDK and its skill integrations.
