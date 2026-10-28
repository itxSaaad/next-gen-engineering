# Observability worked example

## Decision brief

| Question | Application |
| --- | --- |
| What | A latency regression investigation |
| Who | Service owners and release reviewers |
| When | When p99 increases after a release |
| Where | Route dashboards and representative traces |
| Why | A stable median can hide a slow tail |
| How | Compare releases under the same workload and isolate wait time |
| How much | Investigate the affected route and time window before widening scope |

**Choice** — Use a controlled reproduction to confirm the hypothesis.

**Trade-off** — A dashboard correlation is fast to find but may not establish causation.

**Rule and best practice** — Measure completed throughput and tail latency together.

Continue with [Queues and event-driven processing](01-queues-and-events.md) and the [week 03 practice](practice-work/README.md).

## Beginner — connect the signals

A log describes one event, a metric summarizes many events, and a trace connects timed operations. A browser error, API log and worker log can share a correlation ID when they belong to one user action.

## Practicing engineer — define a service objective

For a report list, propose a target such as 99 percent of successful requests under 500 ms over a stated window. Define how failures count and where latency is measured. Track request rate, error rate and latency by stable route name. Avoid high-cardinality identifiers in metric labels.

For exports, measure time from acceptance to completion and oldest pending age. A fast acceptance response can coexist with a growing backlog.

## Architect — investigate a regression

A release increases p99 from 700 ms to 2 seconds while median latency stays stable. Compare route and release dimensions, inspect slow traces, and separate pool wait from query time. Check whether a changed query returns more rows or causes repeated lookups.

Use a controlled workload to test the hypothesis. Compare completed throughput and resource consumption before and after the change. An alert should identify the affected user journey and provide a response owner.

## Worked review

A dashboard shows low API CPU and high pool wait. Inspect transaction duration and connection occupancy. Adding API replicas can increase the connection ceiling and worsen database contention. Verify the fix under the same load.

## Depth review and nearby concepts

### Explain and compare

A trace links spans across boundaries. Metrics describe the population and logs add event detail. Full traces provide detail but cost storage. Sampling reduces volume and can miss rare failures.

### Predict a failure

A sampled trace shows a slow query, while aggregate errors remain unchanged.

### Implement and verify

Correlate route, version, latency histogram and query timing. Test a slow dependency and check the trace path.

### Defend the decision

Explain how to avoid treating one trace as proof of the population-wide cause.

Read the related [observability](02-observability.md) to connect the boundary to the next design choice.

## Public references

- [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/) covers the roles of traces, metrics and logs.
- [OpenTelemetry Traces](https://opentelemetry.io/docs/concepts/signals/traces/) covers spans and context propagation.
