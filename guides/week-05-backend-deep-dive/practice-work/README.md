# Week 05 — Cache and request budgets

## Read first

Read [backend deep dive](../README.md). Compare endpoint freshness, cache invalidation and shared capacity budgets.

## Task

1. Cache a report summary for a bounded period.
2. Advance the clock and verify a miss after expiry.
3. Spend tokens on expensive work and calculate the next available capacity.

## Worked example

Run `node --test solution.test.mjs`. The [solution](solution.mjs) uses a deterministic clock and local state. It demonstrates behavior only. A distributed deployment needs atomic shared updates and a defined outage policy.

## Verify and explain

Change the TTL and token refill rate. Predict the result before running the tests. Explain the stale-reader race and why the database remains authoritative. Read the [endpoint policies](../02-endpoint-cache-policies.md) for the production trade-offs.
