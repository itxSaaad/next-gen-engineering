# Connection pooling and capacity

## Decision brief

| Question | Application |
| --- | --- |
| What | Connection pool budgeting |
| Who | Application and database operators |
| When | Before adding replicas or deployment overlap |
| Where | Each API and worker process and the database |
| Why | Avoid saturating the database with idle or waiting connections |
| How | Sum pool maxima across all processes and reserve headroom |
| How much | Four API pools of 20 plus three worker pools of 20 total 140 |

**Choice** — Bound per-process pools against a shared database budget.

**Trade-off** — A central pooler can multiplex connections but adds an operational dependency.

**Rule and best practice** — Include maximum replicas, relays and start-first overlap.

Continue with [Caching and API scalability](05-caching-and-apis.md) and the [week 04 practice](practice-work/README.md).

Opening a database connection per request adds overhead and can exhaust the database. A pool reuses a bounded set of connections and makes excess callers wait or fail within a deadline.

## Budget example

Assume the database allows 200 connections. Reserve 40 for administration, maintenance, and headroom. Four API replicas at 20 connections each use 80. Three worker replicas at 20 each use 60. The planned total is 140 against a 160-connection application budget.

| Consumer | Replicas | Pool maximum | Total |
| --- | --- | --- | --- |
| API | 4 | 20 | 80 |
| Workers | 3 | 20 | 60 |
| Reserved | — | — | 40 |

The remaining 20 application slots provide limited headroom. Include temporary overlap during rolling releases and autoscaling in the calculation. A deployment that doubles replicas can exceed the budget.

## Saturation

Measure pool wait, active connections, transaction duration, and timeout rate. Long transactions hold slots and may cause a backlog even when the database has spare CPU. Set an acquisition deadline and return a controlled temporary failure when it expires.

## Trade-offs

A central pooler can multiplex some connections, depending on transaction mode and application features. It adds another dependency. More connections can reduce throughput through CPU contention and memory pressure. Use a load test to find the useful concurrency range.

## Saturation example

A pool of 20 has 20 active connections and 30 waiting requests. Increasing the pool may move the queue into the database. Check transaction duration, query plans and whether workers hold connections while waiting on external work.

Set a bounded acquisition timeout. Track active, idle and waiting connections per process, plus database connection count and transaction duration. Include every process type and the maximum replica count in the budget.

**Worked answer** — Four API pools of 20 and three worker pools of 20 consume up to 140 slots. A start-first deployment adding two API tasks adds 40 slots, exceeding a 160-slot application budget. Reduce overlap or revise the limits after measuring.

## Depth review and nearby concepts

### Explain and compare

A client pool and a database connection are different resources when a transaction pooler sits between them. Direct pools are straightforward. A pooler can multiplex work but adds limits and session behavior to understand.

### Predict a failure

Eight API replicas at 10 connections plus four workers at 4 and six reserved slots total 102 direct connections.

### Implement and verify

Compute the peak including rollout overlap. Repeat with two poolers capped at 24 server connections each and enumerate other consumers.

### Defend the decision

Defend a bounded acquisition timeout and explain why increasing pools can worsen database contention.

Read the related [system design](01-system-design.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Connection Settings](https://www.postgresql.org/docs/current/runtime-config-connection.html) covers connection limits and reserved slots.
- [PgBouncer Features](https://www.pgbouncer.org/features.html) covers the differences between pooling modes.
