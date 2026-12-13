# Canonical methods

Give each domain one logical owner and each task within it one canonical operation that implements its rules.

When two callers implement the same decision, a fix in one can leave the other returning a different result or writing a different state. A change to a domain
rule should take one edit to the rule, regardless of how many entry points or running instances use it.

**Rules:**

- Before implementing a task, find the module that owns its state and rules. Use its existing operation, or add the missing behavior there. Other modules use the
  owner's published interface.
- Let entry points translate their own inputs and results. Put the shared decision and its effects behind the owner's operation. Keep similar-looking code
  separate when it answers a different domain question and must be free to change independently.
- Preserve required redundancy within a process and across the system. Replicas can run the same operation. Independent fallback mechanisms can implement
  different ways to fulfill its contract; the owner defines when to use them and what outcome callers can rely on. Keep failover independent of the component that
  failed.

**Example:**

An API endpoint and a retry worker both calculate the refundable amount and issue a credit. If only the endpoint picks up a new refund limit, retrying can
credit more than the original request allowed. Have both call billing's `issueRefund` with the same request identifier. Billing decides the amount and whether
the credit has already been issued. Keep the standby workers: if a worker dies after the credit is recorded, another can retry through the same operation
without issuing it twice.

> Severity for plan review: **BLOCK**.
