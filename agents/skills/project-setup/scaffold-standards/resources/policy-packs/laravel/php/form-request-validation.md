# Request validation

Validate user-supplied data at the entry point. Inline rules in a small controller when clear; use a Form Request when complexity or reuse warrants it.

Keep request rules and their messages together at the boundary. A Form Request gives complex or shared validation a named home; small rules can stay in the
controller.

**Rules:**

- Validate and authorize external input at its entry point. Keep custom messages with their rules and pass validated input downstream.
- Use `$request->validate(...)` for simple controller rules or a Form Request when a separate contract is useful.
- A Form Request owns `rules()`, `authorize()`, and custom messages.
- Livewire components validate through `rules()` or `#[Validate]` attributes; the rules live in one place per component.
- Custom messages live beside the rules in the Form Request.
- Client-side validation is a UX convenience; the server remains authoritative and a `422` is the final word.
- {{GEN:name where Form Requests live given {{MODULE_LAYOUT}}, and how a controller maps validated input into the project's cross-module Data contracts. Detect
  and confirm.}}

**Example:**

```php
// Simple validation can stay in the controller.
public function store(Request $request)
{
    $data = $request->validate(['name' => 'required|string|max:120']);

    return Customer::create($data);
}

// A Form Request can own a more complex or reused contract.
public function store(StoreCustomerRequest $request)
{
    return new CustomerResource(Customer::create($request->validated()));
}
```

> Severity for plan review: **WARN**.
