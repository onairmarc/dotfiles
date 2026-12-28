---
name: code-review-go
description: Review Go source, tests, modules, and workspaces. Extends code-review with Go API compatibility, concurrency, error handling, and package tests.
---

# Go code review

Read `~/.agents/skills/code-review/SKILL.md` first. Follow its workflow with the overrides below. Keep the base severity tiers, scheduling rules, and output
modes (agent prompts by default, full report with `--full`).

## Step 2: Select Go changes

From the base diff inventory, select `.go` files, `go.mod`, `go.sum`, `go.work`, and `go.work.sum` at any depth. Match either side of a rename and retain
deletions. In a mixed-language review, apply these rules to the Go portion only. If the Go selection is empty, skip this portion.

## Step 3: Find packages and tools

Group changed files by their nearest enclosing module and package directory. Read the relevant `go.mod`, active `go.work`, and CI commands for supported Go
versions, build tags, platforms, and vendoring. For deleted packages, trace surviving importers. For module-only changes, trace affected imports before choosing
package targets.

Check `command -v go` for `go vet` and `go test`. Check `command -v staticcheck` and `command -v golangci-lint` when the project uses them. Prefer the project's
pinned commands when they support the selected packages. Avoid running the same analyzer twice through different runners.

## Step 4: Confirm execution

Use the base permission prompts. Include the package targets and any build flags. For concurrency changes, offer `go test -race` on supported targets and
explain its extra runtime. If approval is unavailable, continue with manual review.

## Step 5B: Check compatibility

- Trace exported signature, receiver, interface, and generic constraint changes through callers and implementations. Check method sets for both `T` and `*T`.
- Compare zero-value behavior, JSON tags, omitted fields, and nil versus empty slices against actual consumers and fixtures.
- Check whether callers can still match errors with `errors.Is` and `errors.As`. Trace changes to wrapping, sentinel values, and typed nils returned as
  interfaces.
- Check module paths, minimum Go versions, replacements, and build constraints. Verify that packages used outside the workspace still resolve without local
  workspace overrides. Tie checksum changes to the dependency change before drawing conclusions.

## Step 5D: Review Go behavior

- Trace each new goroutine to its exit on success, error, and cancellation. Check blocked sends when consumers stop early, channel close ownership, and
  `WaitGroup` ordering. For loop captures, check the effective Go language version and whether the loop declares or reuses its variables.
- Identify conflicting accesses to shared maps, slice backing arrays, and reused buffers. Show which operations can overlap and what synchronization is missing.
  Check for locks copied after first use and locks held across blocking calls.
- Follow request contexts through outbound calls. Check who calls each cancel function and closes response bodies, files, and SQL rows on every return path. Check
  whether deferred cleanup inside loops holds resources too long.
- Trace partial reads, write and flush errors, `rows.Err()`, and transaction commit failures. Check whether shadowed errors can cause a false success or prevent
  rollback.

## Step 5E: Check test coverage

Use the base test inventory. For `foo.go`, start with `foo_test.go`, then inspect other `*_test.go` files in the directory, including external `package p_test`
tests. Follow relevant integration tests elsewhere. Check build constraints and read assertions for the changed behavior.

Flag a missing case as a Nitpick when you can name the untested behavior and expected result. Existing tests can cover a change without edits. For test-only
changes, check for weakened assertions, shared state in parallel tests, and timing assumptions.

## Steps 6 and 7: Run approved checks

Run from each affected module with explicit package paths, such as `.` or `./internal/store`. Use the project's build flags. Passing individual `.go` files can
omit package dependencies and bypass build constraints.

- Static analysis: `go vet <packages>`, `staticcheck <packages>`, or `golangci-lint run <packages>`, as approved.
- Tests: `go test <packages>` or `go test -race <packages>` as approved. Use `-run '^(TestRead|TestWrite)$'` with actual test names when the relevant cases are
  known. Run the affected package tests when shared setup or helpers change.

Report missing targets, build failures, and `[no tests to run]` separately from passing tests. Attribute diagnostics to the change only after tracing the cause.
