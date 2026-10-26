# Offline-first architecture

## Decision brief

| Question | Application |
| --- | --- |
| What | Durable local drafts |
| Who | Desktop application engineers |
| When | When edits must survive disconnection or process exit |
| Where | Local transactional store and editor |
| Why | A network-dependent save can lose work |
| How | Commit the draft and pending operation together |
| How much | Choose a measured save interval and disclose the unsaved window |

**Choice** — Use a local transaction for each committed draft and outbox entry.

**Trade-off** — A JSON file is simple but atomic multi-record recovery is harder.

**Rule and best practice** — Show saved only after commit and surface disk-full failures.

Continue with [Synchronization and event delivery](02-synchronization-and-events.md) and the [week 02 practice](practice-work/README.md).

Treat local storage as the immediate source for the editing experience. A user should see a draft save without waiting for a network round trip. A local database persists the answer and a pending change record in one transaction.

```mermaid
flowchart LR
  U[Editor] --> L[(Local database)]
  L --> S[Sync worker]
  S --> A[Submission API]
  A --> D[(Server database)]
  A --> E[Execution queue]
  E --> W[Execution worker]
```

## Durability boundary

Only display “saved locally” after the transaction commits. If the process stops before commit, the previous committed answer remains. A restart scans pending changes and resumes delivery. A local commit cannot protect against a destroyed device or corrupted disk, so communicate that unsynchronized work is still at risk.

## Example

An answer changes from revision 4 to 5 while offline. In one transaction, update the draft and insert an outbox row containing a stable event ID, answer ID, base revision, and new content. A crash after commit leaves both records available. A disk-full error leaves the previous version intact and the UI must show that the new edit was not saved.

## Design questions

How often should typing be committed? A short debounce reduces writes but creates a small window of unsaved input. Define that window and flush pending edits on explicit save when possible. Test forced shutdown during the write.

## Local storage design

Use a transaction-capable local store such as SQLite for drafts and pending operations. Model an answer row and an outbox row linked by answer ID. Persist the expected server revision with the operation. Keep database work off the UI thread and limit transaction duration.

A local save can fail because storage is full, a write is interrupted or the database cannot be opened. Preserve the last committed state, show the failure and offer a recovery path. A backup or export policy must account for the sensitivity and lifecycle of the data.

**Worked answer** — If the app dies after committing both rows but before updating the screen, restart reads the committed draft and pending operation. The UI derives status from storage.

## Depth review and nearby concepts

### Explain and compare

An offline-first client persists local edits before attempting synchronization. The server remains authoritative for accepted shared state. A memory buffer is simple but disappears on restart. A durable local queue survives process termination at the cost of migration and recovery work.

### Predict a failure

The app closes after saving a draft but before enqueueing it. The edit can be stranded.

### Implement and verify

Commit the draft and outbox entry in one local transaction. Restart after commit and verify that both are present.

### Defend the decision

Explain which state is local, pending and accepted, and what the user sees while disconnected.

Read the related [state and recovery](04-state-and-recovery.md) to connect the boundary to the next design choice.

## Public references

- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html) covers local transaction durability and atomic commit.
- [SQLite WAL](https://www.sqlite.org/wal.html) covers concurrency and checkpoint behavior in WAL mode.
