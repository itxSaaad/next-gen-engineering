# Review a multi-component backend diagram

## Begin with a user journey

A reporting application lets a user request an export. The API records the request, a worker generates a file, and the user checks status before downloading it. Draw the synchronous path separately from the background path. Each arrow represents a call or a message with its own failure behavior.

~~~mermaid
flowchart LR
  C[Client] -->|HTTP request| A[API replicas]
  A -->|transaction| D[(Primary database)]
  A -->|optional cached summary| R[(Cache)]
  D -->|outbox rows| L[Relay]
  L -->|publish event| Q[Queue]
  Q -->|deliver job| W[Workers]
  W -->|read and update job| D
  W -->|write file| O[(Object storage)]
  A -->|read job status| D
  Q -->|after repeated failure| F[Failure queue]
~~~

The cache serves only the example's stale-tolerant summary. Export status comes from the primary. The object store holds output bytes, and the database holds the job's authoritative state and object reference. The queue carries work notifications. The diagram leaves out deployment placement and telemetry, which need separate views.

## Follow one export

1. The API validates the request and commits a job and its outbox record in one database transaction.
2. After commit, the API returns 202 with the job identifier and a status location. This acknowledges acceptance of the job, not completion of the export.
3. The relay publishes the outbox event. If it crashes after publication but before marking the row, it can publish again.
4. A worker claims the job using a durable state transition. It generates the file, writes the object, and records completion. A duplicate notification checks the existing state before doing work.
5. The client polls status with a bounded interval. A completed job exposes the file through the application’s download flow.

The worker must define recovery when an object write succeeds but the database update fails. A stable object key and a reconciliation process can make the retry safe. A job claim needs an expiry or recovery path if the worker disappears. Merely checking a status field before work does not prevent two workers from racing.

## Inspect the failure boundaries

| Failure | Observable symptom | Response to evaluate |
| --- | --- | --- |
| Database unavailable before commit | No durable job exists | Return a temporary failure and retry with the same operation ID |
| Queue unavailable | Outbox age rises | Keep committed events, alert on age and resume publication |
| Duplicate delivery | Two workers receive the same job | Coordinate claims and make completion repeatable |
| Worker stops mid-export | Job remains in progress | Recover expired claims and reconcile partial output |
| Cache unavailable | Summary reads reach the database | Bound fallback and watch database load |
| Read replica lags | Recent writes appear missing | Read current status from the primary |

An alternate durable intake path can accept work while the primary is unavailable only if its durability, deduplication, reconciliation and user-visible status are defined. A queue attempt that failed does not justify returning an accepted response.

## Compare designs

A synchronous export is simpler for short, predictable work, but long jobs consume request capacity and can outlive the client timeout. The queue separates request latency from processing time and adds delivery, recovery and backlog management. A single application process can own both API and worker code while running separate processes when their scaling needs differ.

For an illustrative arrival rate of 12 jobs per second and a sustained worker completion rate of 10, backlog grows by about 120 jobs per minute. Scaling API replicas alone cannot fix that imbalance. Measure oldest job age, completion rate, retries and downstream database capacity before increasing workers.

## Review conventions

Label synchronous calls, asynchronous delivery and ownership. Give each component a reason to exist. Show where a transaction ends and where a retry can duplicate work. Compare the logical view with a deployment view that identifies replica counts and shared dependencies. Use traces to follow a request and metrics to detect sustained backlog.

## Practice

Draw the path when the relay publishes twice and when the worker writes the file but loses its database connection. Explain what a user sees and which state proves completion. Compare your answer with the [week 05 failure review](06-failure-review-lab.md).

## Decision in context

| Question | Application |
| --- | --- |
| What | Asynchronous export processing |
| Who | API, worker and data owners |
| When | When export duration exceeds the request budget |
| Where | Database transaction, relay, queue and object storage |
| Why | Preserve accepted work while separating processing capacity |
| How | Commit an outbox row, deliver and reconcile repeatable work |
| How much | Measure arrival and completion rates plus backlog age |

## Depth review and nearby concepts

### Explain and compare

A diagram is useful when it names state ownership, communication and failure boundaries. A logical diagram explains responsibility. A deployment diagram explains instances, placement and shared capacity.

### Predict a failure

A worker writes an object then loses the database connection before marking the job complete.

### Implement and verify

Draw the recovery path with a stable object key and a durable claim. Identify how reconciliation finds an orphan.

### Defend the decision

Defend asynchronous work only when its recovery and status contract are clear.

Read the related [request and event flows](01-request-and-event-flows.md) to connect the boundary to the next design choice.

## Public references

- [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) explains the database and publication boundary.
- [Standard queue delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) explains why duplicate delivery is possible.
- [Asynchronous request-reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) describes acceptance and status polling.
- [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/) distinguishes traces, metrics and logs.

