# Testing

Choose verification proportional to the change and its risks. Prefer useful **{{TEST_FRAMEWORK}}** regression coverage, and assert what the system promises
rather than how the implementation words it.

Tests that pin down an exact validation message, an exact log string, or an exact query break on harmless refactors and teach both humans and agents to write
brittle code. A test that asserts the contract — the record persisted, the response issued, the job dispatched — survives refactors and fails only when behavior
actually regresses. A failing test is useful when it can reproduce a bug without disproportionate setup.

**Rules:**

- Add or update tests when they provide useful regression coverage. An existing test or direct check can be enough for a small, low-risk change.
- The suite runs with `{{TEST_COMMAND}}` and must be green before a change merges.
- Follow the idioms of **{{TEST_FRAMEWORK}}**; do not invent a parallel test style alongside it.
- Prefer the framework's data-driven test form, such as an xUnit theory, when one test body covers the same contract for different declared inputs and expected
  outputs. A one-row parameterized test is valid when the contract is naturally data-driven and another row can be added without changing the test body.
- Keep a standalone test when a case needs different setup, asynchronous sequencing, fixture state, cleanup, cancellation, platform requirement, or assertion
  shape. Preserve every converted source case as a separate, visible data row.
- **Never skip, mark pending, or delete a failing test to reach green.** Fix the code, or fix the expectation with a stated reason. A skipped test is a hidden
  regression.
- Assert what the system promises, not how the implementation phrases it. One test, one behavior — a single failing assertion should name the broken behavior
  without a debugger.
- Fix pre-existing failures you encounter; the build blocks on them regardless of who introduced them.
- Do not put per-test cost back into the suite. Follow [Test suite performance](./test-suite-performance.md) when adding tests, factories, suite-level fakes, or
  runner pins.
- {{GEN:where tests live given {{MODULE_LAYOUT}}, the test-file naming convention for {{TEST_FRAMEWORK}}, how to run a scoped subset, the project's coverage
  expectation, and any shared fixture an author must know about (a global test context, a seeded tenant/account, a container the suite boots). Detect from the
  repo; ask the user for the coverage bar and the fixture semantics if they cannot be detected. Name the runner's collected paths so an uncollected file is not
  added. If `pest-conventions.md`, `xunit-theories.md`, or `react-inertia-data-driven-tests.md` was written, point at it for the framework-specific data-driven
  test form.}}

**Example:**

{{GEN:a short {{TEST_FRAMEWORK}} snippet contrasting a test that pins an implementation-wording detail ("Bad") with one that asserts the contract the entry
point promises ("Good").}}

> Severity for plan review: **BLOCK**.
