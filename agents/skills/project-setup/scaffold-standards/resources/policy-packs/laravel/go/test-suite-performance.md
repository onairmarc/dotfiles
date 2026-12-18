# Laravel Go test suite performance

Avoid repeated expensive setup and use the lightest test harness that exercises the behavior.

Repeated database seeds, unnecessary parent rows, and full application setup can dominate a suite. Laravel Go can seed shared database fixtures once per test
database and provides factories and fakes for the work each test needs.

**Rules:**

{{GEN:retain only rules for infrastructure this project's suite uses, including database refresh, seeders, factories, fakes, and parallel test packages.}}

- For shared fixtures needed by most database tests, use the installed version's seed-once option alongside database refresh. Do not reseed the shared graph
  inside each test transaction. Seed-once data is committed and visible to every test using that database, so account for it in assertions.
- Use pure Go tests without the application or database harness when they cover the behavior. Do not duplicate fakes already configured by the suite.
- Reuse factory parents and the faker's password hash. For large datasets use the factory's bulk insert only when skipped hooks, events, and callbacks are not
  part of the behavior under test.
- Avoid clearing shared caches or modifying shared external state in parallel tests. Preserve test environment settings that isolate external side effects.
- Use table-driven subtests for cases with the same setup and assertions; retain distinct tests where their behavior or isolation differs. Never drop assertions
  merely to merge tests.
- Ensure the Go test runner collects every test file. Assert IDs returned by the application rather than assuming counters reset on transaction rollback.
- {{GEN:name the actual test command, test client setup, seed-once configuration, shared fakes, and database isolation used by the project.}}

**Example:**

For a test needing three posts for one user, create the user once and use `client.CreateMany(3, factories.Post.For(user))`. For pure formatting logic, use an
ordinary Go test without constructing the application.

> Severity for plan review: **BLOCK**.
