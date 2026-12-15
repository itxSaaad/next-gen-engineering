# Rollout rehearsal

## Decision brief

| Question | Application |
| --- | --- |
| What | Rollout rehearsal |
| Who | Service owners and reviewers |
| When | Before a production rollout or after a regression |
| Where | Task history, proxy responses and application metrics |
| Why | Test recovery while the consequences are limited |
| How | Compare baseline and new versions and rehearse rollback |
| How much | Observe throughout the monitor period and the full rollout |

**Choice** — Rehearse task failure and behavioral regression separately.

**Trade-off** — Health checks catch process failures but may miss wrong results.

**Rule and best practice** — Verify the previous version against current data before restoring it.

Continue with [Swarm services and stacks](01-swarm-fundamentals.md) and the [week 07 practice](practice-work/README.md).

## Beginner — observe a version change

The example application returns its version and instance name from the metadata endpoint. Deploy version one, then version two. During replacement, requests may reach either version. The proxy forwards to the service, and Swarm distributes connections to tasks.

## Practicing engineer — inspect the rollout

Track desired and running replicas, task history, update state and application responses. Start-first replacement requires temporary capacity. The example updates one task at a time and monitors it before proceeding. A process health check does not establish correctness of every route.

Test list filtering and pagination during the update. Compare errors and latency with a baseline. Long-lived connections can keep traffic on an old task longer than short requests.

## Architect — plan recovery

A task failure inside the monitoring window can trigger the configured rollback. A behavioral regression after the window requires an explicit decision. Check whether old code can read current data and messages before restoring it.

Use compatible schema expansion before deploying code that needs new fields. Migrate existing data, then remove obsolete fields after old versions are retired. A service rollback cannot reverse committed data changes.

## Worked rehearsal

If a new version returns the wrong totals while health checks pass, stop promotion. Confirm the regression using the same representative requests. Restore the previous compatible version, verify response behavior and record the failure timeline. Test automatic task-failure rollback separately from manual behavioral rollback.

## Depth review and nearby concepts

### Explain and compare

A rollout rehearsal records baseline behavior, transition observations and recovery evidence. A successful command indicates a command outcome. It does not establish correct behavior across all replicas.

### Predict a failure

The deployment command loses its connection after the service specification changed.

### Implement and verify

Inspect the actual specification and task history before retrying. Compare version and behavior through the proxy.

### Defend the decision

Defend the recovery decision using observed state and identify remaining untested paths.

Read the related [rolling updates](03-rolling-updates.md) to connect the boundary to the next design choice.

## Public references

- [Docker Rolling Updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) covers service update controls and rollout behavior.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
