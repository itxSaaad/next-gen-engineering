# Transactions and concurrency

## Decision brief

| Question | Application |
| --- | --- |
| What | Atomic updates and isolation |
| Who | Database and domain engineers |
| When | When concurrent requests can change the same record |
| Where | Database transaction boundary |
| Why | Prevent lost updates and duplicate reservations |
| How | Use conditional updates or short row locks with bounded retries |
| How much | Test two writers against one remaining slot |

**Choice** — Prefer a conditional update for a single-row invariant.

**Trade-off** — A row lock can simplify multi-step decisions but increases waiting.

**Rule and best practice** — Keep external calls outside transactions and acquire locks consistently.

Continue with [Connection pooling and capacity](04-connection-pooling.md) and the [week 04 practice](practice-work/README.md).

A transaction groups changes into a unit. Atomicity means all changes commit or none do. Consistency preserves declared invariants. Isolation controls interactions between concurrent transactions. Durability preserves committed changes across supported failures.

## Lost update

Two workers read a remaining capacity of 1 and each writes 0 after accepting a reservation. Both appear successful. Use an atomic conditional update and check the affected row count.

```sql
UPDATE capacity
SET remaining = remaining - 1
WHERE id = $1 AND remaining > 0
RETURNING remaining;
```

Create the reservation in the same transaction. If no row is returned, report that capacity is unavailable. A unique operation ID can prevent a retried request from creating another reservation.

## Isolation choices

Read committed gives each statement a view of committed data at its start in PostgreSQL. Repeatable read provides a stable transaction snapshot with possible serialization failures. Serializable rejects executions that cannot be ordered consistently. Choose the weakest level that preserves the required invariants and handle retryable transaction failures.

## Locking

Optimistic concurrency checks a version during update and rejects stale writes. Pessimistic locking holds a row lock while a transaction makes a decision. Keep transactions short and acquire locks in a consistent order to reduce deadlocks. Retry a deadlock victim only within a bounded policy.

## Exercise

Draw two concurrent transactions updating the same row. Explain which statement enforces the invariant and what the client sees when it loses the race.

## Optimistic and pessimistic choices

A versioned update includes the expected version in its predicate and increments the version on success. A zero-row result signals a conflict or missing record. Return enough context for a caller to refresh and decide whether to retry.

A row lock can simplify a short critical section involving multiple related reads and writes. Keep network calls outside the transaction. Acquire multiple locks in a consistent order and handle deadlock or serialization failures with bounded retries.

**Worked answer** — Two reservations compete for the last slot. A conditional decrement and reservation insert in one transaction permit only one success. A retry uses the same operation ID so a lost response cannot reserve a second slot.

## Depth review and nearby concepts

### Explain and compare

A transaction groups changes. Isolation controls what concurrent transactions may observe. Optimistic revision checks avoid waiting but can reject work. Row locks serialize conflicting updates.

### Predict a failure

Two transactions read a balance of 10 and each writes 9. One decrement is lost with an unguarded read-modify-write.

### Implement and verify

Use a conditional UPDATE or a row lock, then run two sessions and assert the final balance is 8.

### Defend the decision

Explain why retrying a serialization failure requires retrying the whole transaction.

Read the related [database design](02-database-design.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) covers visibility and retry requirements at each isolation level.
- [PostgreSQL Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) covers row lock behavior and deadlock considerations.
