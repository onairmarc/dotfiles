# Data Transfer Objects

Use the simplest clear data shape for the task. Framework-native values and inline typed shapes are suitable for small payloads; a dedicated transfer object
earns its cost when it protects a meaningful contract or removes duplication.

**Rules:**

- Use framework-native types for simple in-process and serialized data. Introduce a transfer object when the contract or reuse justifies it.
- A transfer object's shape is its list of public typed fields. Do not write a constructor whose body only assigns its own parameters to fields.
- Keep or add a constructor **only** when its body does real work — normalization, derived defaults, invariant checks.
- Preserve the required wire shape and validation at external boundaries.
- {{GEN:name the construct this project uses for transfer objects in {{PRIMARY_LANGUAGE}} (record, struct, data class, DTO library type), where those types live
  given {{MODULE_LAYOUT}}, and any serialization contract they must satisfy. Detect and confirm.}}

**Example:**

{{GEN:a short {{PRIMARY_LANGUAGE}} snippet contrasting a boilerplate promote-and-assign constructor ("Bad") with a declarative typed field list ("Good"), plus a
second "Good" case where a constructor is justified because its body normalizes a value.}}

> Severity for plan review: **WARN**.
