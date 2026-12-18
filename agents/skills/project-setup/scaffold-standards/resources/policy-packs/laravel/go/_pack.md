# Laravel Go policy pack

**Pack gate:** The target uses Go and its `go.mod` requires the `go.laravel.com` module. Inspect the target's resolved module version and its bundled
documentation before applying a policy; Laravel Go is in beta and APIs may change between versions.

Each row is selected only when its own gate matches. If the installed version lacks a named API, adapt the policy to its documented equivalent or leave that
policy out and retain its applicable core counterpart. Confirm the pack with the user before adoption.

| Policy file | Severity | Index category | Individual gate | Supersedes core policy |
|---|---|---|---|---|
| `laravel-go-migrations.md` | WARN | Data, configuration, transfer shapes | The project owns a database schema and uses Laravel Go migrations. | `schema-migrations.md` |
| `laravel-go-validation.md` | WARN | Logging, errors, validation | The project accepts external input and uses Laravel Go validation. | `input-validation.md` |
| `model-data-access.md` | BLOCK | Data, configuration, transfer shapes | The project reads or writes relational application data. | `data-access.md` |
| `model-and-transfer-contracts.md` | WARN | Data, configuration, transfer shapes | Always (with pack). | `data-transfer-objects.md` |
| `typed-configuration.md` | BLOCK | Data, configuration, transfer shapes | Always (with pack). | `typed-config-objects.md` |
| `model-factories.md` | BLOCK | Testing and documentation | Tests use Laravel Go models and factories. | `test-data-factories.md` |
| `test-suite-performance.md` | BLOCK | Testing and documentation | The project uses Laravel Go's test client. | `test-suite-performance.md` |
| `distributed-locks.md` | WARN | Concurrency and background work | Workers need cross-process mutual exclusion and Laravel Go cache locks are available. | `concurrency-guards.md` |
| `queue-jobs.md` | WARN | Concurrency and background work | The project dispatches queued jobs or uses queued listeners. | `background-jobs.md` |
| `ambient-log-context.md` | WARN | Logging, errors, validation | The installed version supports Laravel Go log context. | — |
| `laravel-go-tasks.md` | WARN | Concurrency and background work | The project runs concurrent or background work. | — |
| `laravel-go-workflows.md` | WARN | Concurrency and background work | The project uses Laravel Go durable workflows. | — |

**Notes for the skill:**

- Laravel Go migrations are forward-only. The migration policy settles the core policy's reverse-step requirement with a tested forward correction and a
  deployment recovery plan; it does not promise a nonexistent rollback command. Preserve the other applicable core rules.
- The queue policy selects synchronous listeners and explicit job payloads rather than queued listeners or serialized models. The model contract policy selects
  published structs for structured cross-module traffic. Keep every other applicable core requirement.
- The factory policy uses explicit parent reuse via `For` or `Recycle`, rather than an implicit database lookup. Factories do not need model-side registration.
  The test performance replacement uses seed-once per test database, not a PHP worker fixture.
- The validation policy preserves the core boundary, authorization, message, and server-authority rules. Use the installed API, since the framework is in beta.
- Resolve links against selected policies. Repoint `laravel-go-tasks.md` from `background-jobs.md` to `queue-jobs.md` when the latter is written, or remove the
  link when neither applies. Remove the optional cache-key link in `distributed-locks.md` when `cache-key-naming.md` is not written.
- Repoint surviving references to superseded files: `configuration-access.md` to `typed-configuration.md`, `error-handling.md` to
  `laravel-go-validation.md`, `test-helper-classes.md` to `model-factories.md`, and `module-isolation.md` to `model-and-transfer-contracts.md`. Repoint
  `background-jobs.md` references to the selected lock and transfer policies when it survives. The performance replacement keeps the same filename.
- Make `structured-logging.md` point to `ambient-log-context.md` when written. When the test performance replacement is written, link it to the selected
  factory policy and `testing.md`; link `testing.md` to the replacement. A link does not select a policy.
- Read the version-matched documentation bundled with the installed module. When the generated `writing-laravel-go-apps` skill is present, its
  `scripts/docs-path.sh` locates those docs. Check the project's module and actual capabilities rather than assuming every current web API exists.

**Sources:** [Installation](https://laravel.com/go/docs/installation), [Development](https://laravel.com/go/docs/development),
[Migrations](https://laravel.com/go/docs/migrations), [Validation](https://laravel.com/go/docs/validation),
[Tasks](https://laravel.com/go/docs/tasks), [Workflows](https://laravel.com/go/docs/workflows), [Queues](https://laravel.com/go/docs/queues),
[Factories](https://laravel.com/go/docs/factories), [Configuration](https://laravel.com/go/docs/configuration),
[Logging](https://laravel.com/go/docs/logging), [Context](https://laravel.com/go/docs/context), and [Cache](https://laravel.com/go/docs/cache).
