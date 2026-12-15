# Rolling updates and rollback

## What changes during a rollout

A rolling update replaces running tasks in batches. The service keeps a desired replica count while the orchestrator changes the task specification. During the transition, old and new versions can both receive requests.

The [example stack](../../deliverables/week-07-deployment/projects/rolling-deployment/stack.yml) requests three app replicas. It uses start-first ordering and parallelism one. The intended transition is to start a replacement before stopping the corresponding old task. This requires room for an additional task. It does not guarantee that the replacement returns correct business results.

## Read the policy

| Setting | Example value | Consequence |
| --- | --- | --- |
| Replicas | 3 | Three app tasks are desired in steady state |
| Parallelism | 1 | Replace at most one task per update batch |
| Order | start-first | Allow old and replacement tasks to overlap |
| Delay | 5 seconds | Wait between update batches |
| Monitor | 20 seconds | Observe updated tasks for failures within the configured window |
| Failure action | rollback | Request the previous service specification on a qualifying update failure |

The image health check calls the app's readiness endpoint every five seconds, with a three-second timeout, a ten-second start period and three retries. These settings interact with the monitor window. Measure startup and failure-detection time before choosing production values. A failure detected after the window may require a separate decision.

## Follow one replacement

```mermaid
sequenceDiagram
  participant M as Swarm manager
  participant O as Old task
  participant N as New task
  participant P as Proxy
  M->>N: Schedule replacement
  N-->>M: Task starts
  M->>O: Retire corresponding old task
  P->>N: Requests through service endpoint
  M->>M: Observe task update state
  M->>M: Continue or apply failure action
```

The diagram describes the intended sequence. Actual timing depends on scheduling, health checks, routing and shutdown. Inspect task history and request results during a rehearsal. A running task and a ready application are different observations.

## Capacity and compatibility

With three tasks using 256 MiB each, the app's steady allocation is approximately 768 MiB. One overlapping task brings the estimate to 1,024 MiB, before the proxy, runtime overhead and other workloads. A single node with less spare capacity can leave the replacement pending. In a multi-node cluster, placement and per-node capacity also matter.

Old and new versions must understand shared data and messages. For a renamed database field, add the new field while retaining the old one. Deploy compatible writers, backfill existing data and verify both representations. Switch readers after the backfill is complete. Remove the old field only after old versions and the rollback window are retired. Restoring an image cannot undo a committed data migration.

## Choose among strategies

| Strategy | Fit | Cost |
| --- | --- | --- |
| Rolling | Compatible stateless versions and limited spare capacity | Mixed versions during transition |
| Blue-green | A separately validated version and a deliberate traffic switch | Approximately two full environments during overlap |
| Stop then start | A maintenance window permits interruption | Requests can fail while the replacement starts |

Rolling fits the example because the report data is read-only, the versions can coexist and four app tasks fit the intended budget. Blue-green becomes more attractive when a rapid switch to a fully prepared environment is worth the extra capacity. Neither strategy reverses data changes.

## Diagnose a failed release

A new task exits during the monitor window. Inspect update state and task history, then verify the version and a representative report request through Nginx. A rollback can itself fail or pause.

A different version may pass health checks while returning incorrect report totals. Compare the same request against the previous version. Stop further promotion and restore the previous version only if it remains compatible with current data. The sample version check covers one response, so it cannot establish correctness of every route or task.

If the deployment command loses its connection, inspect the actual service specification and running tasks before repeating it. The command's missing response leaves the outcome uncertain.

## Rehearse and explain

Follow the [week 07 lab](practice-work/README.md) on a disposable engine. Record task states, response versions and the result of rollback. Explain which evidence would distinguish a scheduling failure from a wrong-result regression.

For the decision rationale, see the [architecture document](../../deliverables/week-07-deployment/projects/rolling-deployment/docs/architecture-rationale.md) and [release strategy comparison](04-release-strategies.md).

## Decision in context

| Question | Application |
| --- | --- |
| What | Replace service tasks in batches |
| Who | Release and application owners |
| When | When promoting a compatible version |
| Where | Orchestrator, proxy and shared data |
| Why | Maintain service capacity during replacement |
| How | Start, observe and retire tasks within a budget |
| How much | Example uses three replicas and one overlapping task |

Start-first replacement needs spare capacity and compatible versions. Measure real readiness and user-facing behavior during the transition.

## Depth review and nearby concepts

### Explain and compare

A rolling update replaces a subset of tasks while old and new versions coexist. Rollback restores a service specification. Start-first preserves overlap at a capacity cost. Stop-first can reduce overlap while temporarily reducing capacity.

### Predict a failure

A replacement passes process health but returns incorrect totals. Task monitoring alone can miss the regression.

### Implement and verify

Send a representative request during a disposable rollout and compare results by version. Check rollback compatibility with current data.

### Defend the decision

Defend the overlap budget and explain why reverting an image cannot undo a database change.

Read the related [release strategies](04-release-strategies.md) to connect the boundary to the next design choice.

## Public references

- [Docker Rolling Updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) covers service update controls and rollout behavior.
- [Docker Swarm Services](https://docs.docker.com/engine/swarm/services/) covers desired service state and update behavior.
