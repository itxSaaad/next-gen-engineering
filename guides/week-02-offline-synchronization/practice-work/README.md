# Week 02 — Durable synchronization lab

For a database-level concurrency experiment, read the [submission workflow](../07-concurrent-submission-workflow.md) and run the [two-session lab](concurrent-submission.md).

## Goal

Observe the difference between a duplicate operation and a stale edit. The local client and server use separate SQLite files. The test closes and reopens the client database to simulate a restart.

## Read first

Read [Idempotency and concurrent edits](../03-consistency-and-conflicts.md) and the [protocol walkthrough](../06-sync-protocol-walkthrough.md). Identify which ID stays constant on retry and which revision changes after a successful write.

## Run

From this folder, use Node 22.13 or later with the built-in SQLite module.

```sh
node --test solution.test.mjs
```

The tests create temporary files and remove them afterward. The [solution](solution.mjs) uses a transaction for the draft and outbox, and another transaction for the server answer and operation outcome.

## Trace the first test

| Step | Client outbox | Server |
| --- | --- | --- |
| Save first draft | `op-1`, base 0 | No answer |
| Apply, then lose the response | `op-1` remains pending | Revision 1, outcome for `op-1` |
| Reopen client and retry | Same `op-1` | Returns revision 1 without another write |
| Acknowledge | `op-1` removed | Still revision 1 |
| Submit `op-2` with base 0 | `op-2` remains pending | Conflict, no second accepted operation |

The test calls the server function directly. It does not simulate a real network or prove behavior with multiple server processes.

## Change one assumption

The second test reuses `op-1` with different content. Predict the result before running it. The server rejects the mismatch and a retry of the original content still returns the first outcome.

Next, add a test that attempts to save a duplicate outbox ID with different draft content. The local transaction should roll back both changes. Add a read method for the draft to verify the original content remains.

## Explain the limits

The lab handles one answer at a time. A production client needs per-answer ordering, bounded batches, retry scheduling, a conflict view and a receipt for final submission. The [design submission](../../../deliverables/week-02-offline-synchronization/technical-design.md) covers those boundaries.
