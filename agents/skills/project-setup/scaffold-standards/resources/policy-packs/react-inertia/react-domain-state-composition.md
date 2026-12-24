# React domain-state composition

Use ordinary list and detail queries when they serve the screen. Normalize records or share canonical keys when real cross-screen mutation or consistency needs
justify the extra state machinery.

**Rules:**

- Keep drafts, dialogs, and client-side filters local. Update or invalidate affected queries after mutations where needed.
- Prefer a list response containing records over extra per-record queries when it meets the screen's needs.
- Normalize shared records only when it resolves a demonstrated consistency or reuse problem.
- {{GEN:name the project's query-key and mutation reconciliation conventions, if any.}}

**Example:**

```ts
// A list query is enough when the screen needs a list.
const { data: events } = useQuery({ queryKey: ['events'], queryFn: listEvents });
```

> Severity for plan review: **BLOCK**.
