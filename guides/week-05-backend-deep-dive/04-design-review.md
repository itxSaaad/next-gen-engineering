# Design review and verification

## Decision brief

| Question | Application |
| --- | --- |
| What | Evidence-based design review |
| Who | Technical reviewers and feature owners |
| When | Before accepting a capacity or architecture change |
| Where | Design review and load-test results |
| Why | Tie decisions to observed behavior and user impact |
| How | Trace one success and one failure path for each change |
| How much | Compare the same workload before and after a single change |

**Choice** — Require evidence for the limiting resource before scaling.

**Trade-off** — A quick infrastructure sketch is useful early but misses data and failure flows.

**Rule and best practice** — Record unresolved assumptions with an owner and verification date.

Continue with [Worked schema and concurrency decisions](05-schema-and-concurrency.md) and the [week 05 practice](practice-work/README.md).

## Review checklist

- Trace a read hit, read miss, write, and background job from start to finish.
- Show the database entities, constraints, important queries, and expected query plans.
- Calculate connection budgets for normal operation and temporary deployment overlap.
- Explain how retries, duplicate events, stale updates, and partial failures are handled.
- Name the dashboards and alerts that reveal a bottleneck.
- State which components can be removed if measured demand does not justify them.

## Scenario review

**Database pool exhausted** — Check acquisition wait and transaction duration. Bound the wait, reduce unnecessary queries, and avoid adding replicas until the connection budget is recalculated.

**Queue age increasing** — Compare arrival and completion rates. Check whether workers are waiting on storage or database connections. Increase concurrency only if downstream capacity permits.

**Cache unavailable** — Use a bounded database fallback. If the fallback exceeds the budget, return a temporary busy response for expensive reads and monitor recovery.

**Response lost after job creation** — Retry with the same operation ID. Return the existing job outcome when the request content matches.

## Verification plan

Run representative loads at 50, 100, 200 and 500 concurrent users. Include cold cache, slow database queries, worker interruption, and a burst of job creation. Verify correctness and recovery alongside latency.

## Presenting the decision

Summarize the goal, assumptions, diagram, trade-offs, and open risks. Invite questions about a specific failure. Record what evidence would cause the design to change.

## Review exercise with evidence

A proposed increase from four to eight API replicas improves CPU headroom but doubles potential API connections. Request the pool budget, database utilization and load-test results before approving the change.

Compare the predicted result with a controlled test. If throughput is unchanged and pool wait rises, revert the capacity change and inspect the expensive query path.

**Worked answer** — A reviewer should identify the affected user journey, the evidence, and the smallest corrective action. Record the remaining uncertainty and who will verify it.

## Depth review and nearby concepts

### Explain and compare

A design review connects requirements to evidence and records unresolved risks. A checklist catches common omissions. A scenario walkthrough tests whether component contracts compose.

### Predict a failure

A proposal claims a queue guarantees exactly one result but does not cover a crash before acknowledgment.

### Implement and verify

Walk through commit, crash and redelivery. Add an operation record and an observable duplicate count.

### Defend the decision

Explain which evidence would change the decision and assign an owner to each open question.

Read the related [architecture diagram review](07-architecture-diagram-review.md) to connect the boundary to the next design choice.

## Public references

- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
- [OpenTelemetry Traces](https://opentelemetry.io/docs/concepts/signals/traces/) covers spans and context propagation.
