# Application and worker responsibilities

## Decision brief

| Question | Application |
| --- | --- |
| What | Web and worker responsibilities |
| Who | Application and queue maintainers |
| When | When a request schedules long-running work |
| Where | Browser, API, database and Celery workers |
| Why | Make acceptance and completion independently observable |
| How | Persist a job and outbox, then return its ID |
| How much | Poll with a bounded interval and stop at terminal state |

**Choice** — Move variable exports to a worker.

**Trade-off** — Synchronous work avoids a broker when duration is predictably short.

**Rule and best practice** — Record durable state before acknowledging delivery.

Continue with [Observability worked example](06-observability-worked-example.md) and the [week 03 practice](practice-work/README.md).

A web application can keep a short request path while moving long-running work into a worker. A fictional report service accepts an export request, records the job, and returns its ID. The browser displays progress by polling a status endpoint with a bounded interval.

## Example stack

A Django REST Framework or FastAPI application can expose the HTTP endpoints. PostgreSQL stores reports and job state. Redis can cache short-lived read projections. Celery workers process queued jobs using a configured broker. Choose the broker based on delivery, durability, and operational requirements.

| Boundary | Responsibility |
| --- | --- |
| Browser | Render loading, empty, success and failure states and preserve the job ID. |
| API | Validate request shape, apply domain rules, and persist accepted work. |
| Database | Enforce relationships and store authoritative state. |
| Worker | Claim work, generate the result, and record completion. |
| Scheduler | Trigger periodic reconciliation or cleanup with explicit ownership. |

## Failure scenario

The worker finishes a file but loses its connection before recording the result. A retry can generate a duplicate file. Use a stable job identity and reconcile the output before marking the job complete. Bound retries and surface jobs that need human attention.

## Review

Compare running an export inside the web request with scheduling a worker. Explain latency, failure recovery, infrastructure cost and how the browser learns that processing is complete.

## Contract between components

Return an accepted job ID only after the job and its pending event are durable. The browser can poll the status endpoint with increasing intervals while the job is pending. Stop polling on a terminal state and allow an explicit retry when appropriate.

A worker's concurrency setting must reflect database and processor capacity. Celery's acknowledgment and retry behavior depends on task and broker configuration. Verify it with a worker restart and duplicate-delivery test.

**Worked answer** — A successful file upload followed by a failed database update leaves an uncertain result. Look up the stable output identity before generating another file, then record the result once.

## Depth review and nearby concepts

### Explain and compare

An API owns the response contract. A worker owns background execution and recovery after durable acceptance. One process is simpler for low volume. Separate processes permit independent scaling at the cost of message coordination.

### Predict a failure

An export takes 30 seconds but the HTTP request budget is 2 seconds.

### Implement and verify

Return a job ID after the durable write, expose status, and simulate a worker restart before completion.

### Defend the decision

Explain what 202 means and when returning it would be misleading.

Read the related [queues and events](01-queues-and-events.md) to connect the boundary to the next design choice.

## Public references

- [Asynchronous Request-Reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) covers accepted work and status polling.
- [SQS Visibility Timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) covers message processing windows and redelivery.
