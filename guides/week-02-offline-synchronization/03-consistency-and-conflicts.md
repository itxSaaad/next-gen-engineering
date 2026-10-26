# Idempotency and concurrent edits

## The problem

An assessment editor saves an answer locally, sends it to the server and waits for confirmation. The server commits the answer, then the connection drops. The client cannot tell whether the write happened.

A retry may be necessary. Without a stable operation identity, it can apply the same change twice. A different problem occurs when two devices edit the same answer. Even if each sends its operation only once, the later write can overwrite work it never saw.

This guide separates those two problems and shows how to combine the protections.

## Two identifiers with different jobs

| Value | Meaning | Example |
| --- | --- | --- |
| Operation ID | Identifies one attempted change across retries | `op-731` |
| Expected revision | The server version the change was based on | `12` |
| Result revision | The server version after an accepted change | `13` |

An operation ID stays the same when retrying the same content. A new edit gets a new ID. The server owns revision ordering. Client timestamps are useful for display and diagnostics, but clock drift makes them a poor concurrency rule.

## Walk through a lost response

1. The client has answer A at revision 12 and submits `op-731` with expected revision 12.
2. In one transaction, the server records the operation, updates A to revision 13 and stores the outcome.
3. The response is lost. The client keeps the operation pending.
4. The client retries `op-731` with the same content and expected revision.
5. The server finds the stored outcome and returns revision 13. It does not apply the change again.

The duplicate lookup must happen before rejecting the old expected revision. Otherwise a successful retry would incorrectly appear to be a conflict.

## Walk through two editors

Both devices read revision 12. Device A submits `op-731` and receives revision 13. Device B submits a different operation, `op-900`, still expecting revision 12. The server returns a conflict with the current revision. Device B retains its draft and offers a comparison or an explicit resolution.

A new operation ID alone cannot prevent this lost update. The write must also check the expected revision at the point of mutation.

## Transaction boundary

A practical PostgreSQL approach uses a unique operation ID and a conditional update. The following is pseudocode for the transaction, with a separate statement for reading an existing committed operation.

```text
begin transaction
  insert operation identity and request fingerprint if absent
  if an existing operation owns the ID
    compare the fingerprint
    return its committed outcome, or reject mismatched content
  update answer
    set content = submitted content, revision = revision + 1
    where id = answer ID and revision = expected revision
  if no row changed
    roll back and return a revision conflict
  store resulting revision on the operation
commit
return the stored result
```

The operation identity and answer update must commit together. A separate deduplication write can succeed while the answer write fails, leaving a false success record. Under concurrent inserts, the unique constraint arbitrates ownership. The implementation must account for the database isolation level and retry transaction failures where appropriate.

This example rolls back the operation record on a revision conflict. If clients need repeatable conflict responses, persist a terminal conflict outcome deliberately and document that contract.

## Alternatives and consequences

| Approach | Useful when | Cost or limitation |
| --- | --- | --- |
| Revision check and operation ID | Offline drafts must survive retries without overwriting newer edits | Requires durable outcome storage and conflict UI |
| Last-write-wins | Losing an earlier value is acceptable and the ordering rule is explicit | Can silently discard a valid offline edit |
| Exclusive editing lease | Only one active editor should own an answer | A lease needs expiry and a server-checked fencing value to reject delayed owners |
| Mergeable operations | The domain has a well-defined merge rule | Text and structured edits require careful merge semantics |

Retain operation outcomes for at least the supported retry horizon. If an old operation has expired, do not silently treat it as a fresh write. Define an explicit recovery path for clients returning after that horizon.

## Production checks

- Send the same ID and content twice and verify one revision increment.
- Send the same ID with different content and verify rejection.
- Race two different operations against the same revision and verify exactly one wins.
- Interrupt the response after commit, restart the client and retry.
- Verify a conflicted draft remains available and does not block unrelated answers.

## Practice and review

Run `node --test solution.test.mjs` in [the week 02 lab](practice-work/README.md). The lab covers a lost acknowledgment and a stale revision. Extend it with mismatched ID reuse and a failed local transaction.

The [state machine guide](04-state-and-recovery.md) explains how to present pending, acknowledged and conflicted work. The [protocol walkthrough](06-sync-protocol-walkthrough.md) covers ordering when another edit arrives during a retry.

## Decision in context

| Question | Application |
| --- | --- |
| What | Detect repeated operations and stale edits |
| Who | Client and API owners |
| When | When a retry or concurrent edit arrives |
| Where | Operation records and revision checks |
| Why | Prevent duplicate effects and lost updates |
| How | Reuse operation IDs and compare base revisions |
| How much | One durable outcome per operation |

Revision checks can reject legitimate concurrent edits. Present the conflict and preserve the draft for reconciliation.

## Depth review and nearby concepts

### Explain and compare

An operation ID identifies a retry. A base revision identifies the version an edit was made against. Last-write-wins is simple but can discard an edit. Revision checks surface conflicts for an explicit merge.

### Predict a failure

Two editors start at revision 4. The first commits revision 5 and the second still submits base 4.

### Implement and verify

Apply the first update conditionally, then assert the second reports conflict while preserving its draft.

### Defend the decision

Explain why reusing an operation ID with different content must be rejected.

Read the related [concurrent submission workflow](07-concurrent-submission-workflow.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) covers visibility and retry requirements at each isolation level.
- [HTTP Conditional Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests) covers validators and conditional updates.
