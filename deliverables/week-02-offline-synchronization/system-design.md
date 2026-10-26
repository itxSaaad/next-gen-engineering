# Week 02 — Offline synchronization system diagram

```mermaid
flowchart LR
  E[Editor] -->|Commit draft and operation| L[(Local drafts and outbox)]
  L -->|Pending operations| S[Sync engine]
  S -->|Bounded batch| A[Sync API]
  A -->|Atomic revisions and outcomes| D[(Server database)]
  A -->|Per-item acknowledgment or conflict| S
  S -->|Persist acknowledgment| L
  D -->|Committed execution outbox| R[Job relay]
  R --> Q[Execution queue]
  Q --> W[Execution worker]
  W -->|Result tied to code revision| D
  E --> V[Local status view]
  L --> V
```

The local commit is the boundary for displaying a saved draft. An acknowledgment establishes server acceptance for one operation. A final submission requires a separate receipt for the frozen snapshot. See the [technical design](technical-design.md) for conflict and recovery behavior.
