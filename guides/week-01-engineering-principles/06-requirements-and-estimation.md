# Requirements and estimation

## Decision brief

| Question | Application |
| --- | --- |
| What | Requirements and capacity estimates |
| Who | Product owners and system designers |
| When | Before selecting architecture or sizing |
| Where | Discovery notes and design reviews |
| Why | Avoid optimizing an unstated requirement |
| How | Separate journeys, quality targets, workload and constraints |
| How much | One million daily redirects average about 12 per second before bursts |

**Choice** — Use explicit ranges and validate them with measurements.

**Trade-off** — A single average is easy to calculate but hides peak demand.

**Rule and best practice** — State the measurement point, percentile and time window for latency targets.

Continue with [Clean code and SOLID](01-clean-code-and-solid.md) and the [week 01 practice](practice-work/README.md).

## Beginner — establish the problem

Ask who uses the system, what action they need, and what success means. For a short-link service, creation and redirect are separate journeys. Clarify whether links expire, can be edited, or require custom aliases. Record the answers and unresolved questions before choosing storage.

Functional requirements describe behavior. Quality requirements describe measurable expectations such as latency, availability, retention and recovery. A redirect target of 200 ms needs a percentile, measurement point and traffic assumption to be useful.

## Practicing engineer — estimate demand

Assume one million redirects per day and a peak ten times the daily average. The average is about 12 per second and the peak about 116 per second. Estimate the read/write ratio separately. Averages hide short bursts, and browser traffic may be uneven by link.

For 100,000 new mappings daily retained for 30 days, there are three million live mappings. At 500 bytes each, raw storage is about 1.5 GB. Add indexes, replication, backups and operational headroom after measuring actual row sizes.

## Architect — choose boundaries

A single service and relational database can meet a modest workload. A cache helps when popular links repeat, but adds stale-data and fallback decisions. Sharding introduces routing and cross-shard complexity. Consider it only when measured storage or throughput limits justify the cost.

Document what changes the decision. If the most popular link dominates traffic, test a hot-key workload. If redirects must survive a database outage, define which cached mappings remain valid and how expiry is enforced.

## Worked review

A product owner requests editable links and instant changes. Cached redirects can remain stale after a write. Clarify the acceptable propagation window. Choose a short TTL, explicit invalidation or a direct read according to that requirement. Verify by editing a hot link during concurrent redirects.

## Depth review and nearby concepts

### Explain and compare

Requirements describe observable outcomes. Estimates translate a workload into quantities with explicit uncertainty. Average demand is useful for a baseline. Peak demand and burst duration determine capacity and queue behavior.

### Predict a failure

36,000 requests per hour averages 10 per second, but a 60-second burst at 100 per second changes the queue.

### Implement and verify

Calculate backlog growth at 80 completions per second. The burst adds 1,200 waiting requests if none are dropped.

### Defend the decision

State the assumptions behind the estimate and explain which measurement would most reduce uncertainty.

Read the related [url shortener](03-url-shortener.md) to connect the boundary to the next design choice.

## Public references

- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
