# Distributed request budgets

## Decision brief

| Question | Application |
| --- | --- |
| What | Distributed request budgets |
| Who | Service owners and capacity planners |
| When | When replicas share finite processing capacity |
| Where | API instances and shared Redis state |
| Why | Keep expensive work within the service budget |
| How | Update a token bucket atomically across instances |
| How much | A bucket of 20 with refill of 5 units per second permits a bounded burst |

**Choice** — Use weighted tokens for expensive jobs when costs differ.

**Trade-off** — Fixed windows are simpler but allow boundary bursts.

**Rule and best practice** — Define degraded behavior and account for replica count in local fallback.

Continue with [Design review and verification](04-design-review.md) and the [week 05 practice](practice-work/README.md).

A request budget controls demand on a shared service. Define the unit first, such as requests per workspace or export jobs per minute. Different operations can have different costs.

## Algorithms

| Algorithm | Behavior | Trade-off |
| --- | --- | --- |
| Fixed window | Count requests in each time interval | Simple, but requests at adjacent boundaries can form a burst |
| Sliding window | Count recent requests over a moving interval | Smoother boundary behavior, with greater storage or approximation cost |
| Token bucket | Refill tokens at a steady rate and spend them per request | Allows a bounded burst while controlling long-term rate |

For a token bucket with capacity 20 and refill 5 tokens per second, an idle workspace can make up to 20 immediate unit-cost requests. After the bucket empties, one token becomes available every 0.2 seconds on average.

## Shared state

When several API instances enforce a global budget, Redis can hold the counter or bucket state. Update the state atomically so two instances cannot both spend the same token. Use an agreed time source and expire inactive state. Separate budgets by workspace and operation class.

## Degraded operation

If the shared store is unavailable, choose a policy based on the cost of overload. An inexpensive read may use a conservative local budget for a short time. Expensive job creation may pause with a retry delay. Local budgets are approximate and their total changes with replica count.

## Review exercise

Compare 100 requests arriving around a minute boundary under a fixed window and a token bucket. Explain how you would measure fairness, retry behavior and the effect of adding replicas.

## Worked capacity example

A workspace has a bucket of 20 units and gains 5 units each second. A list costs one unit and an export costs five. After an idle period, four exports exhaust the bucket. One further export can proceed after roughly one second of refill.

Keep the refill and spend operation atomic in the shared store. Decide how to represent fractional refill, what happens on clock changes and how long inactive entries remain. A local fallback changes the global budget as replicas scale.

**Worked answer** — A fixed minute window can admit a burst immediately before and after the boundary. A token bucket limits the burst to its configured capacity while allowing steady refill.

## Depth review and nearby concepts

### Explain and compare

A request budget limits work across a distributed path. Retries consume both time and downstream capacity. A fixed per-hop timeout is simple. A propagated deadline prevents downstream work exceeding the caller's remaining budget.

### Predict a failure

A 600 ms deadline includes 100 ms already spent and a 400 ms dependency call. A second 400 ms retry cannot fit.

### Implement and verify

Calculate remaining time at each step and simulate a retry with backoff. Assert that no attempt starts after the deadline.

### Defend the decision

Defend retry ownership and explain why multiple retrying layers amplify load.

Read the related [failure review lab](06-failure-review-lab.md) to connect the boundary to the next design choice.

## Public references

- [Retry Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) covers bounded retry decisions and transient failures.
- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
