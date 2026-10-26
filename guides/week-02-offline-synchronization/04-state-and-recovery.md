# State machines and recovery

## Decision brief

| Question | Application |
| --- | --- |
| What | Independent persistence, sync and submission states |
| Who | Client and API engineers |
| When | When the UI must explain pending or confirmed work |
| Where | Client state store and server receipt record |
| Why | A single status cannot describe all concurrent states |
| How | Persist relevant transitions and freeze a submission snapshot |
| How much | Confirm once per stable submission ID |

**Choice** — Model save, sync and execution separately.

**Trade-off** — One status field is simpler initially but cannot represent overlapping work.

**Rule and best practice** — Never display confirmed submission before the server receipt.

Continue with [Design and testing exercise](05-design-and-testing.md) and the [week 02 practice](practice-work/README.md).

Model local persistence, delivery, execution, and final submission separately. A draft may be saved locally while its sync is pending. An execution result belongs to one code revision and may finish after a newer edit.

```mermaid
stateDiagram-v2
  [*] --> Editing
  Editing --> SavedLocally: transaction commits
  SavedLocally --> PendingSync
  PendingSync --> Synced: server acknowledges
  PendingSync --> RetryWaiting: temporary failure
  RetryWaiting --> PendingSync: retry becomes due
  PendingSync --> Conflict: revision mismatch
  Conflict --> Editing: resolve draft
```

## Failure matrix

| Scenario | Expected behavior |
| --- | --- |
| Process exits after local commit | Recover pending records on restart. |
| Server commits but response is lost | Retry the same event ID and recover its outcome. |
| Connectivity fails at submission | Show pending submission and confirm only after a server receipt. |
| Execution times out | Record a timeout against the submitted revision and keep the draft. |
| Disk is full | Report the failed local save and preserve the last committed version. |
| Session expires | Pause delivery until the session is restored, then resume pending work. |
| User exits with pending changes | Explain the pending count and allow recovery on next start. |

## Final submission

Capture the intended revision set and request a server receipt for that snapshot. If the response is lost, retry with the same submission ID. The client must distinguish “queued” from “confirmed” and retain the receipt for recovery.

## State ownership

Represent local persistence, delivery, execution and submission as separate state machines. A saved draft can be pending delivery while an older execution is complete. A single status field cannot accurately describe that combination.

Persist transitions that must survive restart. Use a stable submission ID for the frozen snapshot and return the same receipt after a repeated request. If edits are allowed after freezing, define whether they create a new snapshot or are excluded.

**Worked answer** — A timeout after pressing submit leaves the client uncertain. Show pending confirmation, retry the same snapshot ID and mark confirmed only when the server returns its durable receipt.

## Depth review and nearby concepts

### Explain and compare

A state machine names legal transitions and the owner of each transition. A single pending flag is easy to implement. Separate queued, sending and acknowledged states make recovery observable.

### Predict a failure

A client crashes while an item is marked sending. A permanent sending state prevents retry.

### Implement and verify

Restart with an expired sending lease and return the item to pending. Verify that its operation ID remains unchanged.

### Defend the decision

Defend the recovery rule and identify when a terminal failure requires user action.

Read the related [offline first architecture](01-offline-first-architecture.md) to connect the boundary to the next design choice.

## Public references

- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html) covers local transaction durability and atomic commit.
- [Retry Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) covers bounded retry decisions and transient failures.
