# Week 05 — Scalable backend review

This review extends the [week 04 design](../week-04-scalable-backends/technical-design.md). The reporting service remains the example so that decisions can be compared directly.

The [revised system diagram](system-design.md) labels the read, write and asynchronous paths.

## Request and data flow

A list request enters the API through the load balancer. The API builds a key from workspace, filters, cursor and page size. A cache hit returns a bounded projection. A miss acquires an API pool connection, runs the paginated query and populates the cache.

An export request commits the job and outbox record together. The relay publishes the event ID and job ID. A worker claims the job with a version, generates the file outside the transaction and records completion only if the claim still matches. It acknowledges after the result is durable.

## Endpoint decisions

| Endpoint | Freshness | Invalidation or recovery |
| --- | --- | --- |
| GET /reports | 15-second example TTL | Refresh affected collection generation after a committed write |
| GET /reports/{id} | 30-second example TTL | Invalidate the summary after an edit |
| GET /reports/{id}/statistics | 60-second example TTL | Accept bounded staleness or change the generation on data change |
| GET /exports/{id} | Direct database read | Poll with a bounded interval |
| POST /exports | Durable operation outcome | Retry the same operation ID and compare input |
| GET /export-formats | 300-second example TTL | Invalidate when supported formats change |

These values require product approval and measurement. A reader can repopulate an old value after invalidation. Use a generation check for stronger freshness or accept the stated TTL.

## Capacity and failures

Four API pools of 20 and three worker pools of 20 can consume 140 connections. With 160 application slots, only 20 remain for relays and deployment overlap. Recalculate when replicas change.

Use shared request budgets for expensive jobs. A bucket of 20 units refilling at 5 per second permits four immediate five-unit jobs. If the shared store fails, pause expensive creation or use a deliberately conservative temporary policy.

## Verification

Test a lost creation response, duplicate queue delivery, cache outage, stale reader and expired worker claim. Confirm one logical job, bounded fallback, no stale completion and eventual backlog recovery. Compare p95 and p99, pool wait, cache misses and queue age under 50, 100, 200 and 500 concurrent users.

## Practice

Run [week 05 practice](../../guides/week-05-backend-deep-dive/practice-work/README.md) and explain where the local model differs from a shared deployment.
