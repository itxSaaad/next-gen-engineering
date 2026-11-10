# Materialized views and read projections

## Decision in context

| Question | Application |
| --- | --- |
| What | Precompute a frequently used read model |
| Who | Data and API owners |
| When | When repeated aggregation becomes costly |
| Where | Database views or projection consumers |
| Why | Trade freshness and write work for cheaper reads |
| How | Refresh or update a derived representation |
| How much | Measure refresh duration, lag and read savings |

## Compare three read paths

A regular SQL view stores a query definition. A PostgreSQL materialized view stores its result until refreshed. An application projection can be updated from events. A cache-aside entry is populated on demand and can expire. Each has a different freshness and recovery contract.

## Worked report

A dashboard reads totals for 30 days. The source contains millions of line items. A daily aggregate can reduce repeated scans, but a refresh every 5 minutes means recent changes may be missing until refresh completes. If refresh takes 7 minutes, the intended cadence cannot be maintained without a revised schedule or design.

## Operational choices

Define the source of truth, refresh ownership and maximum acceptable lag. A concurrent PostgreSQL refresh has prerequisites including a suitable unique index. A projection consumer must handle repeated events and rebuild from authoritative data. A read replica copies changes asynchronously and has its own lag.

## Exercise and expected result

Compare the query plan for an aggregate with a stored summary. Change one source row and check the summary before and after refresh. Explain why a live balance should use the authoritative read when the freshness contract cannot tolerate lag.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [PostgreSQL materialized views](https://www.postgresql.org/docs/current/rules-materializedviews.html)
- [PostgreSQL REFRESH MATERIALIZED VIEW](https://www.postgresql.org/docs/current/sql-refreshmaterializedview.html)

