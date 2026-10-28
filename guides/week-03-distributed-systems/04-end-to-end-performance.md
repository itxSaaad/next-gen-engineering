# End-to-end performance investigation

## Decision brief

| Question | Application |
| --- | --- |
| What | Browser-to-database performance |
| Who | Frontend and backend engineers |
| When | When users report slow pages |
| Where | Browser waterfall, API traces and database pools |
| Why | A slow page may include several independent bottlenecks |
| How | Measure each stage and repeat the same workload after a change |
| How much | Compare route p95 and p99 with payload size and pool wait |

**Choice** — Batch related reads when a waterfall dominates.

**Trade-off** — A larger response reduces round trips but can delay first render.

**Rule and best practice** — Keep secondary panels independently loadable and ignore stale responses.

Continue with [Application and worker responsibilities](05-application-and-worker-responsibilities.md) and the [week 03 practice](practice-work/README.md).

## Scenario

A dashboard loads in two seconds for most users, but some sessions take eight seconds. Separate browser rendering, network time, API processing, pool wait, database execution, and background work before selecting an optimization.

## Measurement sequence

1. Reproduce with a representative dataset and browser device profile.
2. Inspect the browser performance timeline and network waterfall for sequential requests and large responses.
3. Correlate a slow request with API traces and database timings.
4. Compare p95 and p99 for the same route, filter, and time window.
5. Change one cause and repeat the measurement under comparable load.

## Example

A dashboard makes one request for a report list and then one request per report for its owner. A batch response can reduce round trips, provided the response remains bounded. On the server, check whether the batch still triggers one database query per row. Measure query count and payload size after the change.

## Trade-offs

Parallel browser requests can shorten a waterfall while increasing server concurrency. Larger responses can reduce request overhead while delaying first render. Paginate and load secondary panels when needed. Preserve loading, empty and error states so a slow panel does not block the entire screen.

## Exercise

A trace shows 600 ms of pool wait and 20 ms of query execution. Explain why adding an index may have little impact. Inspect transaction duration and pool demand before considering a larger pool.

## Worked investigation

Suppose a page takes eight seconds. Browser timing shows six seconds before the first API response and two seconds of rendering. The API trace shows five seconds waiting for a connection. Inspect pool occupancy and transaction duration before changing rendering code.

If the pool is occupied by exports, separate worker and API budgets and release connections before file generation. Repeat the same workload and compare pool wait, p95 and p99, completed throughput and database utilization.

**Edge case** — A filter changes while an earlier request is pending. Ignore or cancel the older result so it cannot replace the newer view. Show a local error state when a secondary panel fails.

## Depth review and nearby concepts

### Explain and compare

End-to-end latency includes waiting as well as execution. A trace divides the path into observed spans. Optimizing the largest span helps only if it lies on the critical path. Parallel work may overlap.

### Predict a failure

A 700 ms request includes 500 ms waiting for a connection and 50 ms executing SQL.

### Implement and verify

Measure acquisition and query time separately. Reduce transaction hold time in the example and compare p95.

### Defend the decision

Defend the next experiment using measured wait time rather than adding API replicas.

Read the related [observability](02-observability.md) to connect the boundary to the next design choice.

## Public references

- [OpenTelemetry Traces](https://opentelemetry.io/docs/concepts/signals/traces/) covers spans and context propagation.
- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
