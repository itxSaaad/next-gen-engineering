# Week 05 — Revised backend system diagram

```mermaid
sequenceDiagram
  participant C as Browser
  participant L as Load balancer
  participant A as API replica
  participant R as Redis
  participant P as API pool
  participant D as PostgreSQL
  participant O as Outbox relay
  participant Q as Job queue
  participant W as Worker
  participant B as Worker pool
  participant F as Object storage
  C->>L: List reports
  L->>A: Forward request
  A->>R: Read bounded projection
  alt Cache miss
    A->>P: Query page
    P->>D: Execute query
    D-->>P: Rows
    P-->>A: Projection
    A->>R: Store with TTL
  end
  A-->>C: Report page
  C->>L: Create export with operation ID
  L->>A: Forward request
  A->>P: Commit job and outbox
  P->>D: Transaction
  A-->>C: Accepted job ID
  O->>D: Read pending outbox
  O->>Q: Publish event and job IDs
  Q->>W: Deliver job
  W->>B: Claim job
  B->>D: Conditional update
  W->>F: Store generated file
  W->>B: Record result with claim version
  B->>D: Complete job
  W-->>Q: Acknowledge
```

API replicas share request-budget state in Redis. Cache failure uses bounded database fallback. A job's claim and completion checks prevent a delayed worker from overwriting a newer result. Queue retries can reach a dead-letter queue for review. The [technical review](technical-review.md) defines endpoint policies, capacity and verification.
