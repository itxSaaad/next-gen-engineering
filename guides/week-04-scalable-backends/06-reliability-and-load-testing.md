# Reliability and load testing

## Decision brief

| Question | Application |
| --- | --- |
| What | Load and recovery verification |
| Who | Test engineers and service owners |
| When | Before release or capacity changes |
| Where | Disposable environment and load generator |
| Why | Prove user operations remain correct under pressure |
| How | Run baseline, ramp, spike, sustained load and recovery |
| How much | Exercise 50, 100, 200 and 500 concurrent users |

**Choice** — Measure offered load, completed work and correctness together.

**Trade-off** — A fixed virtual-user test is simple but can hide falling arrival rates.

**Rule and best practice** — Record test data, resource limits and recovery time.

Continue with [Relational modeling and query design](07-relational-modeling.md) and the [week 04 practice](practice-work/README.md).

Define success in terms of completed user operations. Separate availability, latency, and data correctness objectives. A service can respond quickly while losing accepted work, so measure both.

## Failure handling

Set a deadline for each dependency within the request budget. Retry transient failures only when the operation is safe to repeat, using bounded backoff and jitter. A circuit breaker can temporarily stop calls to a consistently failing dependency and allow limited recovery probes.

| Failure | Expected response |
| --- | --- |
| Cache unavailable | Use bounded database fallback and monitor saturation. |
| Database unavailable | Fail writes clearly and preserve retry identifiers. |
| Worker slow | Track queue age and scale within downstream budgets. |
| External service slow | Stop at the deadline and retain work for a bounded retry. |
| API instance exits | Route new requests to healthy instances and retry only safe operations. |

## Test plan

Run a baseline, then increase concurrent users through 50, 100, 200, and 500. Model realistic read/write ratios, think time, payload sizes, and cold-cache periods. Add a short spike and a sustained run. Record throughput, p95 and p99 latency, errors, pool wait, database utilization, cache hit rate, queue age, and worker retries.

Change one bottleneck at a time. Verify that accepted jobs complete once and that the system recovers after the load falls. Document the environment and limitations before extrapolating to production.

## Test interpretation

A load test should record offered load and completed throughput separately. If the generator slows down when responses slow, it can hide overload. Use a workload model that represents the expected arrival pattern and measure dropped or delayed requests.

Run warm and cold cache tests, then inject a slow dependency and restore it. Confirm backlog drains and error rates recover. Record the dataset, duration, replica count and resource limits with the results.

**Worked answer** — If p99 rises while median latency stays flat, inspect slow-route traces and pool wait. Averages alone can conceal a small set of expensive requests.

## Depth review and nearby concepts

### Explain and compare

A load test observes behavior under a specified arrival pattern and data distribution. Closed-loop clients slow down as responses slow. Open-loop arrivals can reveal queue growth under a fixed offered rate.

### Predict a failure

A test reports stable throughput while request latency doubles and clients issue fewer requests.

### Implement and verify

Record offered rate, completed rate, error rate and latency together. Run a burst and observe recovery.

### Defend the decision

Explain which workload the test represents and why a passing short test cannot establish sustained capacity.

Read the related [system design](01-system-design.md) to connect the boundary to the next design choice.

## Public references

- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
