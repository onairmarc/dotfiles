# Typed configuration in Laravel Go

Load configuration into typed fields at application setup and read those fields rather than wrapping configuration lookups in getters.

Laravel Go exposes framework settings as a typed `config.Config`; application-specific settings belong with the services that use them. A typed field makes the
contract visible and avoids repeated environment reads and string-keyed access throughout the application.

**Rules:**

- Read environment values when configuring the framework or constructing the service that owns them, using the installed version's typed environment accessors.
- Store application settings in typed fields assigned during construction. Consumers read those fields; do not add methods that only forward a settings lookup.
- A method is appropriate when it computes or derives a value rather than only reading a field.
- Obtain framework configuration and application services through the context or the configuration passed to startup hooks. Treat shared configuration as
  read-only after application construction.
- Keep environment-specific values and secrets out of committed files. Use test configuration overrides rather than mutating shared process state.
- {{GEN:identify the project's configuration setup, service construction, typed accessors, and test override mechanism from its installed framework version.}}

**Example:**

Give a service a `time.Duration` timeout field populated once at startup, then read that field when making its request. Do not create a getter that reads an
environment variable every time it is called.

> Severity for plan review: **BLOCK**.
