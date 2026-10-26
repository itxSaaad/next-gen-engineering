# Concurrent submissions and the last attempt

## The problem

A learner can submit from two devices, or retry after the response disappears. The server must distinguish a retry of the same operation from a second attempt. A counter alone cannot tell the difference. A successful response can be lost even though the database committed.

## How the pieces work

| Question | Decision in this example |
| --- | --- |
| What | A submission consumes one remaining attempt. |
| Who | The client generates an operation ID. The server owns the counter and outcome. |
| When | Reuse the ID for retries of the same logical submission. |
| Where | Store the counter and operation record in one database transaction. |
| Why | Prevent duplicate consumption and preserve the original result. |
| How | Lock the assessment row, check the operation record, then consume capacity and insert the result. |
| How much | One row lock per assessment at a time. Measure lock wait before increasing concurrency. |

The database transaction is the boundary. The operation ID is scoped to the assessment and bound to the submitted content. In production, persist the full result needed to replay the response and define how long the record remains available. A client must never reuse an ID for a different submission.

~~~text
Client -> begin transaction
       -> lock assessment row
       -> find operation ID
          found + same content -> return stored outcome
          found + different content -> reject conflicting reuse
          absent + no attempts -> return no attempts
          absent + capacity -> insert result + decrement counter
       -> commit -> respond
~~~

The response is sent after commit. If the connection disappears during commit, the client retries with the same ID and the server checks the stored result.

## Three interleavings

1. Two requests use the same ID. The first obtains the row lock and commits. The second waits, then reads the stored result and leaves the counter unchanged.
2. Two requests use different IDs with one attempt left. The first commits. The second observes zero and receives a controlled rejection.
3. A request commits and its response is lost. The retry retrieves the stored result. If the original transaction rolled back, the retry can proceed normally.

A lookup before acquiring the lock can miss an uncommitted operation. If the caller then checks the counter after waiting, it can wrongly reject a retry as exhausted. Check again while holding the lock. Under PostgreSQL Read Committed, each statement sees a new snapshot of committed data. Other isolation levels can require transaction retries.

## Alternatives and limits

An atomic conditional update can protect a counter with less application logic, but the operation record still needs a transaction and a unique constraint. Serializable isolation can detect conflicting execution and require retries. A process-local mutex cannot coordinate separate replicas. All writers must follow the same lock order and invariant. Bound lock waits and retry only appropriate transient failures with the same operation ID.

A hot assessment serializes submissions. Measure lock wait and transaction duration. Avoid external calls while holding the lock. If a submission triggers downstream work, record an outbox event in the transaction and deliver it separately.

## Practice

Run the [two-session lab](practice-work/concurrent-submission.md) after reading [transactions](../week-04-scalable-backends/03-transactions.md). Predict the result of each interleaving before running it.

## Decision in context

| Question | Application |
| --- | --- |
| What | Serialize attempt consumption per assessment |
| Who | Client and database transaction owner |
| When | On submission or retry |
| Where | Assessment row and operation record |
| Why | Prevent double consumption and replay results |
| How | Lock, check, write and commit |
| How much | One attempt per new operation, bounded lock wait |

## Depth review and nearby concepts

### Explain and compare

A row lock serializes attempt consumption for one assessment. The operation record distinguishes retries from new attempts. A conditional update protects the counter. A lock plus stored outcome makes retry behavior easier to explain.

### Predict a failure

A retry waits for the last attempt to commit. Checking capacity before checking the stored outcome wrongly reports exhaustion.

### Implement and verify

Run the two-session lab and verify accepted then existing, with remaining zero. Repeat with a different operation ID and expect no_attempts.

### Defend the decision

Defend the lock order and explain why a process-local mutex cannot coordinate multiple replicas.

Read the related [consistency and conflicts](03-consistency-and-conflicts.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html) explains statement snapshots and retry behavior.
- [PostgreSQL explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) describes row locks and deadlocks.
- [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html) explains the separate local durability boundary used by an offline client.

