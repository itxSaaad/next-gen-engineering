# Worked system design review

## Decision brief

| Question | Application |
| --- | --- |
| What | Asynchronous document processing |
| Who | API, worker and product engineers |
| When | When processing exceeds the request deadline |
| Where | Document API, durable job state and worker |
| Why | Keep acceptance responsive while preserving work |
| How | Commit job and outbox together, then publish and claim work |
| How much | Size workers from arrival rate and measured processing time |

**Choice** — Use a durable job for variable multi-minute processing.

**Trade-off** — Synchronous processing has fewer components when work is predictably short.

**Rule and best practice** — Reconcile orphan files and deduplicate repeated job delivery.

Continue with [Requirements and estimation](06-requirements-and-estimation.md) and the [week 01 practice](practice-work/README.md).

## Problem

A fictional document service accepts uploads and produces a searchable summary. Users need immediate confirmation that a document was accepted, while processing may take minutes. Clarify file size, peak uploads, retention, acceptable processing delay, and whether duplicate submissions are meaningful.

## Proposed flow

```mermaid
flowchart LR
  C[Browser] --> A[Document API]
  A --> F[(File storage)]
  A --> D[(Document records)]
  D --> R[Outbox relay]
  R --> Q[Processing queue]
  Q --> W[Summary worker]
  W --> D
```

The API stores the file, records its location and a pending job, and returns a document ID. A worker processes the job and records the result. The browser polls the status at a bounded interval. A failure between file storage and database commit may leave an orphan file. A reconciliation job can remove unreferenced files after a safe retention period.

## Responsibilities

The controller validates the request shape and maps outcomes to HTTP responses. The service decides whether the operation is valid and coordinates the transaction. A repository persists document state. The worker calls the same domain rules when transitioning a job.

## Alternatives

Synchronous processing is easier to reason about for small documents but ties latency to processing time. A durable queue adds delivery and recovery work. Start with the simplest option that meets the processing deadline and expected peak.

## Review discussion

A worker completes processing but crashes before acknowledging the message. Explain how the next delivery recognizes the completed job. Then discuss a traffic spike that fills the queue. Identify which metric reveals the delay and when adding workers would help.

## Decision record exercise

Write the assumptions, chosen approach, rejected alternative, operational cost, and a measurable trigger for revisiting the design.

## Recovery and acceptance

A file can be uploaded successfully while the database transaction fails. Give the upload a stable temporary identity, then record its ownership when the document commits. A reconciliation process identifies unreferenced files older than the recovery window. Do not remove files that an active upload or retry still needs.

Measure acceptance latency separately from completion latency. A fast acceptance response can conceal a growing queue. Test a processor delay, a duplicate message and a worker crash after result generation.

**Worked answer** — A completed job is recognized by its durable state. If output generation has an uncertain outcome, reconcile by stable job identity before repeating the external operation.

## Depth review and nearby concepts

### Explain and compare

A design review tests a proposal against stated requirements and evidence. A modular monolith keeps deployment simple. Separate services can scale independently but introduce network and release coordination.

### Predict a failure

A reporting query blocks an interactive request during a large export.

### Implement and verify

Move the export to a background job in a sketch. Define accepted, running, completed and failed states and the status response.

### Defend the decision

Compare synchronous and asynchronous export using a 2-second request budget and a 30-second job.

Read the related [architecture reviews](04-architecture-reviews.md) to connect the boundary to the next design choice.

## Public references

- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) covers separating presentation, domain and data responsibilities.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
