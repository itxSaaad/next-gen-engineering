# Architecture and request flow

## Decision brief

| Question | Application |
| --- | --- |
| What | Scalable reporting architecture |
| Who | API, data and operations engineers |
| When | Before accepting a higher traffic target |
| Where | Load balancer, API, cache, database and workers |
| Why | Connect each component to a measured constraint |
| How | Trace reads, writes and asynchronous jobs separately |
| How much | Start with 500 users at one list request per five seconds, then test bursts |

**Choice** — Use a modular API and separate export workers.

**Trade-off** — A single process is simpler but long exports compete with interactive requests.

**Rule and best practice** — Label arrows with data flow and show pool ownership.

Continue with [Relational design and SQL performance](02-database-design.md) and the [week 04 practice](practice-work/README.md).

## Requirements

Users browse reports, create export jobs, and check their progress. Assume 500 active users at peak, with reads dominating writes. Exports can take minutes. Define latency and availability targets with stakeholders before sizing infrastructure.

```mermaid
flowchart TD
  C[Web and desktop clients] --> L[Load balancer]
  L --> A[API instances]
  A --> R[(Cache)]
  A --> P[API connection pool]
  P --> D[(PostgreSQL)]
  D --> O[Outbox relay]
  O --> Q[Job queue]
  Q --> W[Export workers]
  W --> B[Worker connection pool]
  B --> D
  W --> F[Object storage]
  Q --> X[Dead-letter queue]
```

The load balancer distributes requests to healthy API instances. A report list checks a bounded cache entry, then reads the database on a miss. Creating a job writes the job and its outbox record in one transaction. The relay publishes the job identifier. A worker generates the file, stores it, and records the result.

## Scaling points

API replicas increase request capacity when application resources are limiting. Workers scale according to queue age and available database capacity. A database connection pool belongs to a process or an explicit pooling service. Each replica has a budget.

## Boundaries

The database is authoritative for job state. Object storage holds generated files. The queue carries work identifiers rather than large report contents. If publication repeats, the worker checks durable job state before repeating effects.

## Review

Explain the path of a list request and a job creation. Identify the bottleneck if database CPU is saturated while API CPU remains low.

## Capacity and request budgets

At 100 list requests per second and 150 ms mean service time, roughly 15 requests are in flight in a stable system. A peak can be much higher. Allocate an explicit budget to API processing, pool wait, query execution and response transfer. Measure each stage before increasing replicas.

A deployment may temporarily overlap old and new instances. Include that overlap in connection and memory budgets. A load balancer must stop routing to a task that is draining.

**Worked answer** — When database CPU is saturated, adding API replicas can increase contention. Examine the dominant query plans and pool wait, then reduce query cost or shed expensive work before scaling application capacity.

## Depth review and nearby concepts

### Explain and compare

A system design starts with user flows, data ownership and workload assumptions. Replicas scale only the parts they replicate. A single process reduces coordination. Separate workers help when background work has a different scaling profile.

### Predict a failure

At 100 requests per second, each request holds a connection for 200 ms. Average in-flight database work is about 20.

### Implement and verify

Draw the synchronous path and calculate arrival rate times mean hold time. Then double the hold time and recalculate.

### Defend the decision

Explain why this steady-state estimate cannot predict p99 or prove the system meets its objective.

Read the related [connection pooling](04-connection-pooling.md) to connect the boundary to the next design choice.

## Public references

- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) covers separating presentation, domain and data responsibilities.
- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
