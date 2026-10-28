# Capacity and failure budgets

## Decision brief

| Question | Application |
| --- | --- |
| What | Demand, backlog and failure budgets |
| Who | Capacity planners and service owners |
| When | Before scaling or changing retry policies |
| Where | API deadlines and worker queues |
| Why | Retries and slow dependencies can amplify overload |
| How | Compare arrival and completion rates and allocate deadlines |
| How much | At 55 arrivals and 40 completions per second backlog grows by 15 per second |

**Choice** — Bound retries within the request or job deadline.

**Trade-off** — More retries can recover transient errors while increasing load.

**Rule and best practice** — Use jitter and stop retrying permanent failures.

Continue with [End-to-end performance investigation](04-end-to-end-performance.md) and the [week 03 practice](practice-work/README.md).

Estimate demand in units the system actually handles. If 500 active users each make one request every five seconds, average demand is 100 requests per second. Bursts, background jobs, and uneven request costs can produce a higher peak.

## Find the limiting resource

Measure throughput, latency, CPU, memory, database connections, and queue age while increasing load. If database wait rises while CPU remains low, adding API replicas may increase pressure without increasing completed work.

Little's law relates average work in flight to throughput times average time in a stable system. At 100 requests per second and 0.2 seconds average duration, approximately 20 requests are in flight on average. This estimate does not determine tail latency or burst capacity.

## Failure budgets

Give each dependency a bounded time budget inside the overall request deadline. Retries consume that budget and can amplify load. Use backoff and jitter for retryable operations and stop when the budget is exhausted. For slow work, a durable job may be a better response than holding a request open.

## Exercise

Model a worker that consumes 40 jobs per second while producers create 55. Backlog grows by about 15 jobs per second until demand or capacity changes. Estimate the time to drain 9,000 jobs after demand drops to 25 jobs per second, assuming constant rates.

## Worked backlog calculation

At 55 arrivals per second and 40 completions per second, a ten-minute burst adds approximately 9,000 jobs. When arrivals fall to 25 per second, the net drain rate is 15 per second. Under constant rates, draining takes about 600 seconds.

This calculation assumes comparable job costs and a stable worker rate. A few expensive jobs can invalidate that assumption. Track oldest age and completion latency alongside queue depth.

**Edge case** — Retrying every failed job immediately increases effective arrival rate. Bound retries and use delayed scheduling so recovery does not consume all worker capacity.

## Depth review and nearby concepts

### Explain and compare

Capacity is bounded by the slowest shared resource. Backlog increases when arrivals exceed completions. Adding workers can drain a CPU-bound queue. It can worsen a database-bound queue by increasing contention.

### Predict a failure

At 12 arrivals and 10 completions per second, backlog grows by 120 per minute.

### Implement and verify

Simulate 60 seconds of arrivals and completions, then raise service capacity to 15 and calculate the drain time.

### Defend the decision

Explain why oldest-job age can reveal a problem that queue length alone hides.

Read the related [queues and events](01-queues-and-events.md) to connect the boundary to the next design choice.

## Public references

- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
- [Retry Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) covers bounded retry decisions and transient failures.
