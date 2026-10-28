# Observability and latency

## Begin with a user symptom

A report page sometimes takes two seconds to load. A service average of 180 ms cannot tell us whether the delay occurs in the browser, while waiting for a database connection, or while executing a query.

Logs describe events, metrics summarize behavior over time, and traces connect timed operations. Use them together to test a hypothesis.

## Measure the same request

Consider this illustrative trace for one slow request.

| Stage | Duration |
| --- | --- |
| Browser and network overhead | 120 ms |
| API processing outside database | 40 ms |
| Pool acquisition | 1,400 ms |
| Query execution | 240 ms |
| Total | 1,800 ms |

The pool wait dominates this request. An index could improve query duration, but it would not directly remove the 1,400 ms wait. Inspect pool occupancy, transaction duration and concurrent work before increasing the pool.

A trace identifies one path. A route-level histogram tells us how often that path is slow. Compare p50, p95 and p99 over the same time window, route and workload. Averages can hide a slow minority.

## Instrument boundaries

Record request duration and outcome at the API boundary. Measure connection acquisition separately from execution. For a background export, measure accepted-to-completed time, queue age and retries. Carry a correlation ID into the worker logs and traces.

Use stable route names as metric dimensions. A distinct label for every report ID creates unbounded series growth. Put individual IDs in structured logs or sampled traces when needed, and avoid recording full report contents.

## Investigate a release regression

Suppose p99 rises after a release while p50 stays flat. Compare routes and versions, then inspect slow traces. If worker transactions hold connections during file generation, move the slow work outside the transaction and retest under the same arrival rate.

Check completed throughput and errors as well as latency. A service that rejects most requests can look fast for the few it accepts.

## Decision in context

| Question | Answer |
| --- | --- |
| What | Measure user latency and its contributing stages |
| Who | Service owners define signals and response procedures |
| When | Baseline before a release and compare after it |
| Where | Browser, API, pool, database and worker |
| Why | Locate the bottleneck before changing capacity |
| How | Route metrics, correlated logs and timed traces |
| How much | Set a latency objective with a percentile and time window |

## Practice

Use the [queue and latency lab](practice-work/README.md) to compare samples with the same median and different tails. Explain what the synthetic samples cannot tell you about a real request. See [capacity budgets](03-capacity-and-failures.md) for the effect of sustained overload.

## Depth review and nearby concepts

### Explain and compare

Metrics aggregate behavior, traces follow a request path and logs record individual events. A dashboard detects a trend. A trace localizes one slow request; neither alone proves the root cause.

### Predict a failure

Median latency stays at 80 ms while p99 rises from 300 ms to 2 s after a release.

### Implement and verify

Compare same-route latency distributions by version, then inspect slow traces for pool wait or downstream delay.

### Defend the decision

Defend a service objective that includes the request population and time window.

Read the related [observability worked example](06-observability-worked-example.md) to connect the boundary to the next design choice.

## Public references

- [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/) covers the roles of traces, metrics and logs.
- [OpenTelemetry Traces](https://opentelemetry.io/docs/concepts/signals/traces/) covers spans and context propagation.
