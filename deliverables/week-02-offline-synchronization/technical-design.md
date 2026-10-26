# Week 02 — Offline synchronization design submission

## Scope and assumptions

A fictional desktop assessment editor saves answers and code locally while connectivity is intermittent. It submits a fixed final snapshot when the server confirms it. Plan for 50, 100, 200 and 500 simultaneous candidates. Local persistence protects committed edits against process failure, while device loss remains a risk until synchronization succeeds.

## Architecture

See the [system design diagram](system-design.md) for the local and server data flows.

## Data and ownership

Store each answer with an entity ID, content, local revision, last acknowledged server revision and sync state. Each outbox operation has a stable ID, expected server revision and payload. Commit the draft and outbox entry together. The server stores accepted operation outcomes with the corresponding update in one transaction.

## Synchronization

Send bounded batches in per-answer order. Return a result per operation. A lost response is retried with the same ID. A conflicting server revision pauses that answer's queue and preserves the local draft for resolution. Independent answers can continue. Coalesce unsubmitted draft edits only when intermediate revisions have no required history.

## State transitions

Local save moves from editing to saved only after commit. Sync moves from pending to sending, then acknowledged, retry waiting or conflict. Execution results reference the exact code revision. Final submission has its own snapshot ID and remains pending until a server receipt arrives.

## Recovery matrix

| Failure | Recovery |
| --- | --- |
| Crash during local transaction | Recover the last committed draft and outbox. |
| Crash after local commit | Resume pending delivery on restart. |
| Server commits and response is lost | Retry the same operation ID and recover the recorded outcome. |
| Concurrent edit | Preserve both versions and require an explicit resolution. |
| Session expires | Pause delivery and resume after the session is restored. |
| Execution fails or times out | Record the outcome against the submitted revision. |
| Submission loses connectivity | Keep the snapshot pending and retry its ID. |
| Disk full | Show the failed save and preserve the last committed data. |
| Many clients reconnect | Stagger retries, limit in-flight batches and monitor backlog. |

## Verification

Inject each failure before and after commit. Assert no duplicate effects, no stale overwrite and no confirmed submission without a receipt. Measure local save latency, pending age, API p95 and p99, and database utilization during reconnect tests.

## Trade-offs

A durable outbox adds storage and recovery complexity. A single last-write-wins timestamp is simpler but can discard edits when clocks differ or devices work offline. Prefer explicit revision conflicts where losing work is unacceptable.
