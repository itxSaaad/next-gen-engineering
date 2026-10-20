# Week 01 — Architecture submission

## System and assumptions

Consider a fictional transaction review workspace. Incoming records create review jobs, and analysts inspect the resulting summaries. This is an illustrative design with synthetic names and data. No existing implementation is assumed.

Requirements are to acknowledge accepted records promptly, avoid duplicate jobs, show progress, and retain a clear history of outcomes. Estimate peak record arrival, processing duration, retention and analyst read volume before sizing.

## Architecture

```mermaid
flowchart LR
  I[Record producer] --> A[Review API]
  B[Analyst browser] --> A
  A --> D[(Records and job state)]
  D --> R[Outbox relay]
  R --> Q[Job queue]
  Q --> W[Review worker]
  W --> D
  W --> P[Summary processor]
```

The API validates the record shape and commits the record, job and outbox entry together. The relay publishes a job ID. A worker claims the job, calls the summary processor within a deadline, and records the result. The browser reads the job state through the API.

## Boundaries

The controller translates transport outcomes. The review service owns job creation and transition rules. The repository owns persistence and transaction operations. Supply the repository and processor adapters at the composition boundary so tests can substitute them.

## Trade-offs

A synchronous processor is simpler for a short, predictable operation. A queue keeps request duration independent of slow processing and introduces duplicate delivery and lag. Begin with a modular application and a worker unless independent ownership or capacity requires further services.

## Failure scenarios

A repeated record uses the same operation ID and returns the existing job. A lost queue acknowledgment may redeliver a job, so completion is recorded durably. A slow processor times out and receives a bounded retry. Persistent failure becomes a visible failed job for review.

## Defense

A burst increases queue age. Compare arrival and completion rates, then add workers only if the processor and database have spare capacity. Explain how a worker crash after processing but before recording a result affects retries and reconciliation.
