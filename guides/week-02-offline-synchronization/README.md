# Week 02 — Reliable offline synchronization

## Study sequence

Read the numbered topics below, complete [week 02 practice](practice-work/README.md), then review the [worked deliverable](../../deliverables/week-02-offline-synchronization/technical-design.md).

Design a fictional desktop assessment client that saves drafts while disconnected and submits them when the server confirms receipt. The focus is durable state, repeatable delivery, and explicit recovery.

1. [Offline architecture](01-offline-first-architecture.md)
2. [Synchronization and event delivery](02-synchronization-and-events.md)
3. [Idempotency and concurrent edits](03-consistency-and-conflicts.md)
4. [State machines and failure recovery](04-state-and-recovery.md)
5. [Design and test exercise](05-design-and-testing.md)
6. [Synchronization protocol walkthrough](06-sync-protocol-walkthrough.md)
7. [Concurrent submissions and the last attempt](07-concurrent-submission-workflow.md)
8. [Three-way merge and conflict policy](08-three-way-merge.md)
