# Backend failure review lab

## Decision brief

| Question | Application |
| --- | --- |
| What | Failure review and recovery |
| Who | Service owners and test engineers |
| When | When a dependency fails or a response is lost |
| Where | API, cache, database and queue |
| Why | Validate correctness across failure windows |
| How | For each failure record the invariant, response, signal and recovery |
| How much | Test cold cache, lost response and worker restart separately |

**Choice** — Recover using durable operation outcomes and bounded fallback.

**Trade-off** — Immediate retries may recover quickly but can amplify an outage.

**Rule and best practice** — Verify final state and backlog drain after restoring dependencies.

Continue with [Worked request and event flows](01-request-and-event-flows.md) and the [week 05 practice](practice-work/README.md).

## Beginner — distinguish failure types

A timeout means the caller did not receive a response in time. The operation may still have completed. A validation failure is generally permanent for the same input. A temporary dependency failure may be retried within a bounded policy.

## Practicing engineer — trace a lost response

A job creation transaction commits, but the response is lost. The client retries with the same operation ID. The API finds the recorded result and returns the existing job. A different payload with the same ID is rejected. Verify one job and one logical outbox event exist.

An outbox relay can publish twice if it crashes after publication. The worker checks durable job state and a claim version. A duplicate delivery cannot complete the same state transition twice.

## Architect — handle overload

Redis is unavailable during a peak. Cache misses increase database demand. Bound fallback concurrency, protect the pool budget and temporarily reduce expensive requests. Measure database wait, error rate and cache recovery. Restore normal behavior gradually as the cache warms.

If a worker dependency slows, queue age rises. Compare incoming and completed work. Increasing worker count helps only when downstream capacity remains. Otherwise reduce work admission or improve the dependency.

## Review evidence

For each scenario, state the invariant, expected user response, metric, recovery action and test. A successful recovery includes backlog drain and correct final data.

## Depth review and nearby concepts

### Explain and compare

Failure review separates symptoms, hypotheses and verified observations. A retry helps a transient interruption. Repeating a deterministic error wastes capacity and delays recovery.

### Predict a failure

A worker repeatedly fails on one malformed job while newer jobs wait.

### Implement and verify

Classify the failure, bound retries and move the exhausted item to a review path. Measure oldest waiting age.

### Defend the decision

Defend the recovery procedure and explain what evidence would distinguish overload from a bad input.

Read the related [distributed request budgets](03-distributed-request-budgets.md) to connect the boundary to the next design choice.

## Public references

- [Retry Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) covers bounded retry decisions and transient failures.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
