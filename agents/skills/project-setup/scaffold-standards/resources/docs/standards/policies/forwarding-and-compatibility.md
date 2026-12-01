# Forwarding and compatibility

Call the operation that owns the behavior directly when the caller already has access to it. Keep a separate entry point when it owns a decision, protects a boundary,
or serves a supported caller that cannot migrate in the same change.

A second name for the same operation makes readers follow another call to find the behavior. An obsolete parameter costs more: it tells callers they can make a choice
the implementation no longer honors.

**Rules:**

- Use the existing operation instead of adding a local alias that passes the same inputs and result through unchanged. Multiple uses of that alias still share the
  underlying operation if they call it directly.
- When changing an internal call shape, migrate callers you control together, including tests. Preserve their behavioral assertions. Check registrations, bindings,
  and argument evaluation before dropping the old entry point or an ignored argument.
- Keep an entry point that translates inputs, supplies a meaningful default, enforces a rule, or publishes access to an owning module. A direct call that requires
  exposing the module's internals is evidence for keeping the boundary.
- Honor published compatibility promises, including clients that deploy separately. Identify the supported signature or consumer before removing an old name or call
  shape. When that evidence is missing, settle the support question first.

**Example:**

A caller uses `localQuote(order)` only to call the pricing module's published `pricing.quote(order)`. Call `pricing.quote(order)` directly and remove `localQuote`.
Keep `pricing.quote` even if its body is one line: it lets callers request a quote without depending on the module's private rate calculator.

If an internal `quote(order, useOldRates)` now ignores the flag and its last caller is a test, migrate the test to `quote(order)` and keep its expected-price assertion.
If that signature is still promised to a released client, retain it for the agreed support period.

> Severity for plan review: **WARN**.
