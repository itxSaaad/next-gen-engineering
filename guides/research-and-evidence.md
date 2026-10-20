# Research and evidence guide

## How to use the references

Each numbered guide links to public material relevant to its topic. Read the linked section alongside the worked example. The reference describes the mechanism. The example makes assumptions about a fictional system and shows how to reason about it. Check the documentation for the exact version you operate.

## Inputs and how they shaped the guides

| Material reviewed | What it added | Where to study it |
| --- | --- | --- |
| Container learning outline | Image lifecycle, instruction behavior, storage, networking and multi-container startup | [Container builds](week-06-containers-and-cloud/08-dockerfile-instructions-and-stages.md), [runtime behavior](week-06-containers-and-cloud/09-storage-network-and-runtime.md), [readiness](week-06-containers-and-cloud/10-compose-readiness-and-artifacts.md) |
| Submission workflow diagram | Duplicate operations, the last available attempt and transaction ordering | [Concurrent submission](week-02-offline-synchronization/07-concurrent-submission-workflow.md) and [two-session lab](week-02-offline-synchronization/practice-work/concurrent-submission.md) |
| Connection-capacity diagram | Separate client and database pools, deployment overlap and failure of a pooler | [Connection architecture review](week-04-scalable-backends/08-connection-architecture-review.md) |
| System architecture sketches | Separate request and background paths, cache and database ownership, event publication and replica lag | [Diagram review](week-05-backend-deep-dive/07-architecture-diagram-review.md), [request and event flows](week-05-backend-deep-dive/01-request-and-event-flows.md), [schema and concurrency](week-05-backend-deep-dive/05-schema-and-concurrency.md) |
| API comparison topics | Resource APIs, query schemas, RPC and message contracts serve different consumers | [API communication styles](week-03-distributed-systems/07-api-communication-styles.md) |

Some diagrams omit protocols, routing rules or capacity assumptions. The guides make those assumptions explicit and use illustrative numbers. A diagram alone cannot establish production throughput, failover behavior or durability. Nontechnical material and unreadable detail do not establish an engineering requirement.

## Evaluate a design against evidence

1. State the user-visible requirement and identify the owner of each state change.
2. Find the specification or product documentation that defines the behavior. Compare a second source when the decision depends on a trade-off.
3. Write down workload assumptions and failure cases. Distinguish documented behavior from a design choice.
4. Run the relevant lab or design a measurement. Record the environment, result and what remains untested.
5. Revisit the decision when workload, versions or operational ownership change.

## Cross-check examples

For a cache-aside read, compare the [pattern description](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) with the [HTTP caching model](https://www.rfc-editor.org/rfc/rfc9111.html). An application cache and an HTTP cache operate at different boundaries. A freshness policy must account for both.

For an event following a database write, compare the [transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) with [at-least-once delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html). The outbox closes the database-to-publication gap but consumers still need to tolerate duplicates.

For deployment, compare [Swarm service updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) with [Kubernetes deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/). Both reconcile desired state, but their update and readiness controls differ. Verify the behavior of the platform actually in use.

