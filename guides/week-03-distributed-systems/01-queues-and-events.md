# Queues and event-driven processing

## Decision brief

| Question | Application |
| --- | --- |
| What | Queue delivery and event ownership |
| Who | Producer and consumer maintainers |
| When | When work exceeds the request deadline |
| Where | Outbox relay, broker and worker |
| Why | Decouple variable processing time from acceptance |
| How | Publish stable IDs and acknowledge after durable completion |
| How much | Assume at-least-once delivery and bound retries |

**Choice** — Use an outbox for database changes that must publish events.

**Trade-off** — Direct publishing is simpler but can lose an event after a commit.

**Rule and best practice** — Deduplicate effects and monitor oldest message age.

Continue with [Observability and latency](02-observability.md) and the [week 03 practice](practice-work/README.md).

A queue decouples the time a producer accepts work from the time a consumer completes it. This helps when work duration varies, such as generating a report after an order closes. It introduces delayed completion and a need to observe backlog.

## Delivery contract

A producer publishes a message with an event ID, event type, entity ID, revision, and creation time. A worker processes the message and acknowledges it after durable completion. With at-least-once delivery, the worker may receive the same message again after a crash or lost acknowledgment.

Store the processed ID and business effect atomically where they share a database. For a remote side effect, use the remote system's idempotency contract where available and reconcile uncertain outcomes.

## Publication gap

A database update can succeed while publishing fails. Write an outbox record in the same transaction as the update. A relay publishes it and records progress. A relay crash can still produce duplicates, so consumers must handle them.

## Ordering and failures

Ordering across all events limits throughput. Require ordering only per entity when necessary, and detect stale revisions. Retry transient failures with bounded delays. Route repeatedly failing messages to a dead-letter queue for investigation and controlled replay after correction.

## Exercise

A report worker finishes its database update and crashes before acknowledgment. Explain what the next delivery does and how the operator identifies a stuck message.

## Delivery and ownership

A consumer should define what counts as completion before acknowledging a message. If the business update and deduplication record share a database, write them in one transaction. If an external output is involved, record a stable reference and reconcile uncertain outcomes.

A visibility timeout shorter than normal processing can cause concurrent deliveries. Extend it while work progresses or choose an appropriate duration. A timeout much longer than necessary delays recovery after a crash.

**Worked answer** — A worker commits and crashes before acknowledgment. The next delivery finds the completed operation, skips the effect and acknowledges it. Monitor redeliveries and oldest-message age.

## Depth review and nearby concepts

### Explain and compare

A queue decouples arrival from processing. Delivery and completion are separate events. Synchronous calls give an immediate result. Queues absorb bursts but add lag, duplicate delivery and recovery work.

### Predict a failure

A worker commits a result then crashes before acknowledging the message.

### Implement and verify

Redeliver the message and assert the result remains single. Store an operation record with the state change.

### Defend the decision

Compare an outbox with publishing after commit and explain the crash window in the latter.

Read the related [application and worker responsibilities](05-application-and-worker-responsibilities.md) to connect the boundary to the next design choice.

## Public references

- [Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) covers atomic recording and subsequent publication of events.
- [SQS Standard Delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) covers why a consumer can receive a message more than once.
