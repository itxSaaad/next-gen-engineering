# Synchronization and event delivery

## Decision brief

| Question | Application |
| --- | --- |
| What | Incremental delivery and event ordering |
| Who | Sync and API engineers |
| When | When pending operations reconnect |
| Where | Local outbox, sync worker and server API |
| Why | Recover from partial delivery and lost responses |
| How | Send bounded batches with stable IDs and per-item outcomes |
| How much | Limit batch bytes and concurrent requests using load tests |

**Choice** — Order operations per entity while allowing independent entities to proceed.

**Trade-off** — Global ordering is simpler to describe but limits throughput.

**Rule and best practice** — Persist each acknowledgment before removing its pending operation.

Continue with [Idempotency and concurrent edits](03-consistency-and-conflicts.md) and the [week 02 practice](practice-work/README.md).

An outbox is a durable list of changes waiting for delivery. The worker reads a bounded batch, sends stable event IDs, and marks only acknowledged events as delivered. Keep batches small enough to limit memory and retry cost.

## Delivery sequence

1. Commit the local change and outbox entry together.
2. Send a batch with IDs and per-entity revision information.
3. The server applies each accepted change and records its ID in the same transaction.
4. Persist acknowledgments locally. Leave unacknowledged entries pending.
5. Retry transient failures with exponential backoff and jitter.

A response may be lost after the server commits. Resending the same ID returns the recorded outcome. A batch can partly succeed, so return an outcome per item and avoid marking the entire batch complete.

## Ordering

Order changes for the same answer by revision or a server-issued version. Independent answers can synchronize concurrently. Events for execution results should reference the exact code revision and remain immutable. Violation events need their own stable IDs and explicit retention rules.

## Backpressure

When hundreds of clients reconnect, stagger retries and cap in-flight requests. A server can return a temporary busy response with a retry delay. Track oldest pending age and successful throughput. Avoid retrying permanent validation failures indefinitely.

## Batch protocol example

A batch contains operations A, B and C. The server accepts A, reports a conflict for B and temporarily fails C. Persist A's acknowledgment, retain B for resolution and retry C with its original ID. A transport timeout leaves all outcomes uncertain until the client retries or queries them.

Bound batch size by bytes as well as count. Preserve order for one entity while allowing independent entities to make progress. Track the oldest pending operation and use jitter to avoid synchronized reconnects.

**Edge case** — A client receives an acknowledgment and crashes before persisting it. The next attempt repeats the same operation. Server deduplication must survive that interval.

## Depth review and nearby concepts

### Explain and compare

Delivery moves an operation from a durable outbox to a server, then acknowledges the stored result. At-least-once delivery is practical with deduplication. Assuming one delivery makes lost acknowledgments dangerous.

### Predict a failure

The server accepts operation A but the reply disappears. The client sends A again.

### Implement and verify

Use the same operation ID on retry and assert one server revision. Bound batch size and retain unacknowledged operations.

### Defend the decision

Compare ordering per record with global ordering and explain the throughput cost of the latter.

Read the related [consistency and conflicts](03-consistency-and-conflicts.md) to connect the boundary to the next design choice.

## Public references

- [Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) covers atomic recording and subsequent publication of events.
- [SQS Standard Delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) covers why a consumer can receive a message more than once.
