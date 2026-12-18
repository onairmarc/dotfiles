# C# Policy Pack

**Pack gate:** The repository contains a C# project (`*.csproj`), standalone or referenced by a solution. A solution file alone is insufficient.

Policies in this pack state .NET-specific mechanisms that the language-agnostic core templates leave open. Adopt the pack only after confirming it with the
user; apply each policy only when its individual gate matches.

| Policy file                     | Severity | Index category                  | Individual gate                                                  | Supersedes core policy |
|---------------------------------|----------|---------------------------------|------------------------------------------------------------------|------------------------|
| `shared-state-thread-safety.md` | BLOCK    | Concurrency and background work | Always (with pack)                                               | —                      |
| `xunit-theories.md`             | BLOCK    | Testing and documentation       | A test project references xUnit (`xunit`, `xunit.v3`, or runner) | —                      |

**Notes for the skill:**

- **Mandatory reading:** list `shared-state-thread-safety.md` in `Mandatory policies (always read)` whenever this pack is adopted. Reason: every C# change can
  introduce shared access to previously private state. Keep its `BLOCK` row in `Concurrency and background work`.
- Route C# changes involving shared mutable state or manual locking to `shared-state-thread-safety.md` in the generated root `AGENTS.md`. Keep
  `concurrency-guards.md` for coordination across processes.
- `xunit-theories.md` extends `testing.md`; write both and have `testing.md` link to the pack policy when it is written.
- The policy applies to xUnit attributes only. NUnit and MSTest projects keep the language-agnostic rule until they receive their own pack policy.
- Add `xunit-theories.md` to the existing Testing and documentation section in `policies.md`.
- The generated root `AGENTS.md` must route xUnit test changes to `xunit-theories.md` when the file is written.
