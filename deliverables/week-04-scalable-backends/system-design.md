# Week 04 — Scalable backend system diagram

```mermaid
flowchart TD
  C[Browser] -->|HTTP request| L[Load balancer]
  L --> A[API replicas]
  A -->|Read projection| R[(Redis cache)]
  A -->|Queries and transactions| P[API pools]
  P --> D[(PostgreSQL)]
  D -->|Pending outbox records| O[Outbox relay]
  O -->|Job and event IDs| Q[Job queue]
  Q --> W[Export workers]
  W -->|Claim and completion| B[Worker pools]
  B --> D
  W -->|Generated file| F[(Object storage)]
  Q -->|Exhausted retries| X[Dead-letter queue]
```

The database is authoritative for reports and jobs. API and worker pools have separate process budgets. Cache misses use the database. The relay publishes committed outbox records and may publish more than once. The [technical design](technical-design.md) explains the sizing assumptions and failure handling.
