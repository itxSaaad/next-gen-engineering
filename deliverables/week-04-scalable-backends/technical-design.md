# Week 04 — Scalable backend design submission

## Problem and workload

A reporting service lists reports and generates exports. Assume 500 active users at peak, each requesting a page every five seconds. That is roughly 100 list requests per second before bursts and writes. Measure actual query cost and export duration before selecting capacity.

## Architecture

See the [system design diagram](system-design.md) for request, data and job flows.

API instances own request handling. PostgreSQL holds authoritative report and job state. Redis stores bounded read projections. The outbox relay publishes committed jobs. Workers generate files and record the result. Object storage holds the files. A dead-letter queue retains messages that exceed the retry policy.

## Data model and query

A workspace has many reports. An export job belongs to a report and has a unique operation ID within its workspace. An outbox event references the job. Use foreign keys, non-null columns and a unique operation constraint. Index report lists by workspace, creation time and ID.

```sql
SELECT id, title, created_at
FROM reports
WHERE workspace_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT $4;
```

Use a separate first-page query and a bounded limit. The ID breaks timestamp ties. Compare estimated and actual rows on representative data. Batch owner lookups to avoid one query per result.

## Consistency and workers

Create the job and outbox row in one transaction. A repeated operation ID returns the existing result when its input matches. The relay can publish twice after a crash, so the worker claims the job using a conditional state and revision update. Claims expire and stale owners cannot complete a newer claim. Record the output location before acknowledging the message.

## Cache and capacity

Use the endpoint policies in the [week 05 guide](../../guides/week-05-backend-deep-dive/02-endpoint-cache-policies.md). Commit writes before invalidation and accept bounded staleness for list pages. Critical job state is read directly. Coalesce hot misses and limit fallback concurrency if Redis is unavailable.

For a 200-connection database, reserve 40 slots. Four API replicas with pools of 20 use 80. Three worker replicas with pools of 20 use 60. The remaining 20 application slots must cover the relay and deployment overlap. Recalculate before scaling.

## Request fairness

Use a shared request budget by workspace and operation class. A token bucket can allow short bursts while limiting sustained demand. If shared state is unavailable, use a conservative temporary policy and pause expensive job creation when necessary.

## Reliability and verification

Set time budgets for database and external calls. Retry only safe transient operations with bounded backoff. Test 50, 100, 200 and 500 concurrent users with realistic think time. Include cold cache, a slow query, worker interruption and a lost response. Measure p95 and p99, errors, pool wait, cache misses, queue age and completion rate.

## Trade-offs and review

A queue adds operational work but keeps exports outside the request deadline. A cache reduces repeated reads but creates freshness decisions. More replicas help only when downstream capacity remains. Present the diagram and explain the behavior when the database, cache or worker is unavailable.
