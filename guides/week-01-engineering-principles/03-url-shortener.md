# URL shortener case study

## Decision brief

| Question | Application |
| --- | --- |
| What | Short-link creation and redirect |
| Who | Product owners and service designers |
| When | Before committing to link lifetime and traffic assumptions |
| Where | Link API, mapping store and cache |
| Why | Redirect reads can dominate writes |
| How | Enforce unique codes in storage and cache valid mappings |
| How much | Size using links per day, retention and measured bytes per row |

**Choice** — Start with random codes and a unique constraint for a modest service.

**Trade-off** — Sequential codes avoid random collisions but require coordination and reveal ordering.

**Rule and best practice** — Bound cache lifetime by link expiry and test hot-link misses.

Continue with [Architecture reviews and technical debt](04-architecture-reviews.md) and the [week 01 practice](practice-work/README.md).

## Requirements

A user creates a short link and later follows it to a destination. Ask about expiration, editability, custom aliases, expected read/write ratio, peak traffic, and acceptable redirect latency. Assume initially that links are immutable and reads greatly exceed writes.

## Design

```mermaid
flowchart LR
  C[Client] --> A[Link API]
  A --> K[(Cache)]
  A --> D[(Link database)]
```

Store a unique short code, destination, creation time, and optional expiry. Generate random codes from a sufficiently large alphabet and retry on a unique-constraint conflict. With 62 symbols and eight characters there are 62^8 possible codes. Collision probability grows with the number of generated codes, so measure retries and expand the length if necessary.

## Request flow

Creation writes the mapping before returning the short URL. Redirect looks up a cached mapping, falls back to the database on a miss, and returns a redirect response. Choose temporary redirects when destinations may change, since permanent redirects can be cached by clients. Expired links must be checked even on cache hits.

## Scaling and failure

A popular link can dominate reads. Cache hot mappings with bounded expiry and coalesce concurrent misses. If the cache fails, use bounded database fallback and shed excess load. If the database is unavailable, new links cannot be confirmed. Existing cached links may be served only within their validity policy.

## Defend the design

Compare random codes with sequence-based codes in terms of coordination and collision handling. Explain how an editable link changes invalidation requirements. Estimate storage using links per day × bytes per record × retention days, then include index and replication overhead.

## Worked capacity and consistency

Assume 100,000 new links a day, 30 days of retention and 500 bytes per stored mapping. Raw records need roughly 1.5 GB before indexes, replication and storage overhead. Measure actual row size and growth rather than treating this as a provisioned capacity figure.

A cache miss during a burst can cause many simultaneous reads for one code. Coalesce those reads and bound database concurrency. If a link expires, check expiry on the redirect path and ensure the cache lifetime does not exceed remaining validity.

**Edge cases** — A custom alias can collide with a generated code. Enforce uniqueness at commit and return a conflict for an explicitly requested alias. Retrying a create after a lost response requires an operation ID if duplicate links matter.

## Depth review and nearby concepts

### Explain and compare

A short code maps to a destination. Redirect behavior and creation behavior have different latency and consistency needs. Random codes avoid a central sequence but require collision handling. Sequential codes are simpler to generate but expose ordering.

### Predict a failure

Two creators choose the same code. A uniqueness constraint admits one and the other must retry within a bound.

### Implement and verify

Simulate the same candidate twice, then a fresh candidate. Assert two different mappings and no overwrite.

### Defend the decision

Defend code length using expected volume and collision probability. Separate redirect cache lifetime from edit freshness.

Read the related [requirements and estimation](06-requirements-and-estimation.md) to connect the boundary to the next design choice.

## Public references

- [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) covers method semantics, status codes and request handling.
- [PostgreSQL Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) covers database-enforced integrity rules.
