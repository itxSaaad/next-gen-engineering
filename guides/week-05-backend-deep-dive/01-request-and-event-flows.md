# Worked request and event flows

## Decision brief

| Question | Application |
| --- | --- |
| What | Outbox publication and worker claims |
| Who | API, relay and worker maintainers |
| When | When jobs must survive partial failures |
| Where | Database, queue and object storage |
| Why | Close the gap between committed jobs and published messages |
| How | Commit job and event together, publish, claim and record completion |
| How much | Bound claim leases and message visibility by measured job duration |

**Choice** — Use durable claims with version checks for completion.

**Trade-off** — A long database transaction is simpler to coordinate but holds scarce connections.

**Rule and best practice** — Reconcile uncertain output and replay failed messages only after inspection.

Continue with [Endpoint cache policies](02-endpoint-cache-policies.md) and the [week 05 practice](practice-work/README.md).

## Read path

A client requests a page of reports. The load balancer forwards it to an API instance. The instance derives a cache key from the workspace, normalized filters, cursor, and page size. On a hit it returns the cached projection. On a miss it acquires an API pool connection, runs the bounded query, releases the connection, and stores a short-lived result.

## Write path

The API creates an export job and an outbox row in one database transaction. A relay reads unpublished outbox records and publishes a message containing the job ID and event ID. The relay marks publication after the queue confirms receipt. A crash between publication and marking can cause duplicate delivery.

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant D as Database
  participant R as Relay
  participant Q as Queue
  participant W as Worker
  C->>A: Create export with operation ID
  A->>D: Commit job and outbox record
  A-->>C: Accepted with job ID
  R->>D: Read pending outbox
  R->>Q: Publish event ID and job ID
  Q-->>R: Publication confirmed
  R->>D: Mark published
  Q->>W: Deliver job
  W->>D: Claim eligible job
  W->>W: Generate output
  W->>D: Record result
  W-->>Q: Acknowledge
```

## Worker recovery

Use a durable claim with an expiry so a crashed worker cannot leave a job permanently running. Record the output location with the final state. A worker that loses its claim must not overwrite a newer result. Use a stable output identifier or reconcile existing output after an uncertain upload.

The queue visibility period should cover typical processing or be extended while work progresses. Bound retries, send persistently failing messages to a dead-letter queue, and inspect the cause before replaying. Monitor oldest message age and failed jobs.

## Pool ownership

Each API process and worker process has its own bounded pool unless an explicit shared pooler is deployed. The relay also consumes connections. Include all of them in the database budget and release connections before performing slow file generation.

## Failure windows

A relay can publish successfully and crash before marking the outbox row. The message is then published again. Consumers must treat the event ID as stable across deliveries. A worker can also finish output generation and lose its claim before recording completion.

Use a claim token or version in the completion update. If it no longer matches, reconcile the output without overwriting the newer owner. Keep long-running generation outside database transactions.

**Worked answer** — When a queue message repeatedly fails, capture the failure reason and attempt count in the dead-letter workflow. Replay only after correction and after checking whether the business effect already occurred.

## Depth review and nearby concepts

### Explain and compare

A request path returns a response. An event path communicates a committed change to independent consumers. A synchronous call gives an immediate result. An outbox allows publication after commit and requires duplicate-tolerant consumers.

### Predict a failure

A database commit succeeds but the process stops before publishing the event.

### Implement and verify

Record the event in the same transaction and replay the relay. Simulate a crash after publish but before marking sent.

### Defend the decision

Defend the ownership of each state transition and identify the remaining duplicate window.

Read the related [schema and concurrency](05-schema-and-concurrency.md) to connect the boundary to the next design choice.

## Public references

- [Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) covers atomic recording and subsequent publication of events.
- [SQS Standard Delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) covers why a consumer can receive a message more than once.
