# Weekly guides

Each week contains numbered topic guides and a `practice-work` folder. Read the topics in order, attempt the lab, run its checks, and explain the decision before comparing the result with a requested [deliverable](../deliverables/README.md).

| Week | Topics | Practice |
| --- | --- | --- |
| 01 | [Engineering principles](week-01-engineering-principles/README.md) | [Lab](week-01-engineering-principles/practice-work/README.md) |
| 02 | [Offline synchronization](week-02-offline-synchronization/README.md) | [Lab](week-02-offline-synchronization/practice-work/README.md) |
| 03 | [Distributed systems](week-03-distributed-systems/README.md) | [Lab](week-03-distributed-systems/practice-work/README.md) |
| 04 | [Scalable backends](week-04-scalable-backends/README.md) | [Lab](week-04-scalable-backends/practice-work/README.md) |
| 05 | [Backend deep dive](week-05-backend-deep-dive/README.md) | [Lab](week-05-backend-deep-dive/practice-work/README.md) |
| 06 | [Containers and cloud](week-06-containers-and-cloud/README.md) | [Lab](week-06-containers-and-cloud/practice-work/README.md) |
| 07 | [Deployment strategies](week-07-deployment-strategies/README.md) | [Lab](week-07-deployment-strategies/practice-work/README.md) |

## Reading a decision brief

- **What** identifies the concept or boundary.
- **Who** identifies the people responsible for the decision and its operation.
- **When** identifies the condition that makes the choice relevant.
- **Where** locates the behavior in the system.
- **Why** connects the choice to a user or operational problem.
- **How** describes the mechanism.
- **How much** states a workload, budget or measurement to validate.

The choice depends on the example assumptions. Challenge it using the trade-off, convention and failure scenario. The [guide quality checklist](authoring-and-review.md) explains how to review and improve a topic.

Each numbered guide includes a depth review with a nearby concept, a failure prediction, an implementation exercise and a decision question. Each week also includes a companion topic with a dependency-free Node.js lab in `practice-work`. Run `node --test adjacent-lab.test.mjs` from that folder and inspect `adjacent-lab.mjs` before comparing your result.

The [research and evidence guide](research-and-evidence.md) maps reviewed concepts to the relevant lessons and explains how to verify claims against public documentation.
