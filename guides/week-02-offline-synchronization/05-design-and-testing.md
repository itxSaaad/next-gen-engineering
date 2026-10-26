# Design and testing exercise

## Decision brief

| Question | Application |
| --- | --- |
| What | Failure and load verification |
| Who | Test engineers and system owners |
| When | Before accepting the offline design |
| Where | Disposable test clients and server fixtures |
| Why | Prove recovery under crashes and reconnect bursts |
| How | Inject failures around commits and acknowledgments |
| How much | Test 50, 100, 200 and 500 clients with realistic edit rates |

**Choice** — Check final data and operation counts as well as latency.

**Trade-off** — Happy-path tests are faster but miss uncertain outcomes.

**Rule and best practice** — Record workload assumptions and verify recovery after load falls.

Continue with [Synchronization protocol walkthrough](06-sync-protocol-walkthrough.md) and the [week 02 practice](practice-work/README.md).

Design for 50 to 500 simultaneous candidates. State the editing frequency, average payload size, reconnect distribution, and acceptable synchronization delay. Estimate incoming changes per second before selecting worker and database capacity.

## Test plan

- Force a process exit before and after the local transaction. Verify the committed draft and outbox agree.
- Drop the response after a server commit. Verify a retry returns the same outcome with one effect.
- Submit two edits against the same revision. Verify one wins and the other remains recoverable.
- Interrupt final submission and restart the client. Verify confirmation requires a server receipt.
- Fill local storage and simulate a database outage. Verify the UI remains responsive and errors remain visible.
- Reconnect 50, 100, 200, and 500 clients with randomized delays. Record p95 and p99 latency, pending age, database utilization, and error rates.

## Design review

Draw the client, local database, sync worker, API, server database, and execution worker. Label each arrow with its data and failure behavior. Explain why the queue is durable, how conflicts are resolved, and what happens when backlog grows faster than workers can drain it.

## Trade-offs

Sending every keystroke minimizes lag but increases load. Coalescing draft changes reduces traffic when intermediate versions have no business value. Preserve final submissions and append-only events independently of draft coalescing.

## Example load model

At 500 candidates and one committed edit every ten seconds, the average is 50 edits per second. A reconnect can deliver a backlog of several minutes at once. Measure bytes, operations per batch, API latency and the time until the oldest draft is synchronized.

Run tests with a controlled clock and deterministic retry delays where possible. Include partial batch success and a crash between server commit and local acknowledgment. Verify final data and operation counts after recovery.

**Acceptance example** — A test passes when every committed local draft is either acknowledged or visibly awaiting resolution. A green HTTP response alone cannot establish that condition.

## Depth review and nearby concepts

### Explain and compare

A test plan covers state transitions and interleavings as well as successful responses. Unit tests make transition rules cheap to check. Integration tests establish real transaction and transport behavior.

### Predict a failure

A batch contains three edits and the server commits two before the response is lost.

### Implement and verify

Retry the batch with stable per-operation IDs. Assert two existing outcomes and one new outcome.

### Defend the decision

Explain which failure an in-memory test cannot prove and choose a restart test to cover it.

Read the related [sync protocol walkthrough](06-sync-protocol-walkthrough.md) to connect the boundary to the next design choice.

## Public references

- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
- [Node.js test runner](https://nodejs.org/api/test.html) covers the mechanics of executable Node.js tests.
