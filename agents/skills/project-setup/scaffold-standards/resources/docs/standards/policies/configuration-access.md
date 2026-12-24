# Configuration Access

Environment variables are read at the configuration layer. Application code may use the framework's configuration API directly for small, local uses.

Group related settings in a typed configuration object when a shared contract or multiple consumers justify it. Keep environment reads and defaults in the
configuration layer.

**Rules:**

- Environment variables are read only in the project's configuration layer. Application code, modules, and tests do not read the environment directly.
- Supply a default when one is safe and meaningful; required settings may fail clearly when absent.
- Use a typed configuration object when it makes a shared settings contract clearer — see [Typed Config Objects](./typed-config-objects.md).
- Secrets are never defaulted to a real value and never logged — see [Structured Logging](./structured-logging.md).
- {{GEN:name this project's configuration layer (the directory/files where environment reads are allowed), the environment-read API, and where typed configuration
  objects live given {{MODULE_LAYOUT}}. Detect and confirm.}}

**Example:**

{{GEN:show a simple framework configuration lookup and, if useful, a typed object for related shared settings.}}

> Severity for plan review: **BLOCK**.
