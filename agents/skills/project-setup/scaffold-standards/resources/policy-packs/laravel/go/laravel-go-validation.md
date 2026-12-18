# Laravel Go input validation

Validate external input at its entry boundary using a named, typed input contract.

Laravel Go validates rules on input structs and reports failures in the format appropriate to the request. Keeping the contract separate from a model also
prevents clients from setting fields the endpoint did not intend to expose.

**Rules:**

- Give each external input boundary one named validation surface that owns its rules and messages. Keep the rules out of the handler.
- Check authorization at the boundary before performing work. Keep server-side validation authoritative even when the client also validates.
- For HTTP input, use a dedicated input struct with the framework's validation rules and pass validation errors to the configured error handler. Copy only
  permitted fields into a model; do not bind input directly into the model.
- Distinguish omitted fields from explicit nulls when partial updates need that distinction. Verify the installed version's supported representation.
- Validate non-HTTP input at its own boundary rather than assuming it passed through a request handler.
- {{GEN:identify the installed validation and authorization APIs, input-contract locations, and any confirmed project exception.}}

**Example:**

```go
type StorePost struct {
    Title string `json:"title"`
}

func (f *StorePost) Rules() validation.Rules {
    return validation.For(f, rule.Field(&f.Title, rule.Required, rule.Max(255)))
}
```

The handler validates `StorePost`, checks authorization, and copies `Title` into a new model only after both checks succeed.

> Severity for plan review: **WARN**.
