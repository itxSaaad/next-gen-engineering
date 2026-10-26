# Synchronization protocol walkthrough

## Decision brief

| Question | Application |
| --- | --- |
| What | A worked sync protocol |
| Who | Client and server maintainers |
| When | When an edit occurs while an earlier operation is in flight |
| Where | Per-answer queue and server revision store |
| Why | Later edits need the acknowledgment of earlier edits |
| How | Replay the earlier ID, persist its result, then send the next revision |
| How much | Allow one in-flight operation per answer in this example |

**Choice** — Serialize each answer while permitting other answers to sync.

**Trade-off** — Concurrent same-answer sends reduce waiting but complicate ordering.

**Rule and best practice** — Pause a conflicted answer without blocking unrelated answers.

Continue with [Offline-first architecture](01-offline-first-architecture.md) and the [week 02 practice](practice-work/README.md).

## Beginner — follow one edit

An editor saves answer A locally with operation ID O1 and expected server revision 4. The outbox retains O1 until the server acknowledges it. The screen can show local save and pending sync independently.

## Practicing engineer — define outcomes

A batch response contains one result per operation. Accepted results include the new server revision. Conflicts include the current revision and enough information to recover the draft. Temporary failures retain the same operation ID for retry. Invalid operations stop automatic retries and remain visible for resolution.

When a response is lost, the client repeats O1. The server checks its durable operation record and returns the original outcome. The server must compare the request content when an ID is reused.

## Architect — manage ordering

If the user makes O2 while O1 is in flight, O2 cannot assume the server has already accepted O1. Keep a per-answer queue and derive the next expected revision from the acknowledgment. On conflict, pause that answer and preserve local content. Other answers can continue.

A final submission freezes a snapshot of answer revisions. The server confirms that exact snapshot and records a receipt. If the client restarts during confirmation, it retries the same submission ID. Decide how late edits and a deadline are handled before implementation.

## Failure exercise

The server accepts O1, the response is lost, and the client restarts with O2 pending. Recover O1 first, persist its acknowledgment, then send O2 with the acknowledged base revision. Test the same sequence with another device editing the answer between the two operations.

## Depth review and nearby concepts

### Explain and compare

A synchronization protocol defines request identity, revision, acknowledgment and retry behavior. One operation per request is easier to reason about. Batches reduce round trips but require per-item outcomes.

### Predict a failure

A batch is acknowledged partially and the device reconnects after a restart.

### Implement and verify

Persist acknowledged IDs only, resend the rest and assert the final server state. Include a conflict response for a stale base.

### Defend the decision

Compare batch-level and item-level retry when operations target the same record.

Read the related [synchronization and events](02-synchronization-and-events.md) to connect the boundary to the next design choice.

## Public references

- [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) covers method semantics, status codes and request handling.
- [HTTP Conditional Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests) covers validators and conditional updates.
