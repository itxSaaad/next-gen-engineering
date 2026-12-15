# Swarm services and stacks

## Decision brief

| Question | Application |
| --- | --- |
| What | Swarm desired state |
| Who | Platform operators and service owners |
| When | When defining replicated services |
| Where | Managers, workers, services and stacks |
| Why | Reconcile task failures against an explicit replica count |
| How | Declare replicas and inspect task placement after changes |
| How much | Three replicas on one node still share one failure domain |

**Choice** — Use a stack to version related service definitions.

**Trade-off** — A single-node cluster is simple but cannot tolerate node loss.

**Rule and best practice** — Plan manager quorum and spare capacity for production placement.

Continue with [Reverse proxy and scaling](02-proxy-and-scaling.md) and the [week 07 practice](practice-work/README.md).

Docker Swarm schedules services across nodes. Managers maintain the desired state and coordinate scheduling. Workers run tasks assigned to them. A service describes an image, replica count, and update policy. A stack groups related services in a Compose-style file for deployment.

## Desired state

If a service requests three replicas and a task exits, Swarm attempts to replace it. A replica count does not guarantee availability. Capacity, placement, application startup, and dependencies affect whether replacement tasks can run.

## Example

A reporting API runs three replicas and an export worker runs two. Scale the API when request throughput is constrained by application capacity. Scale workers when queue age rises and database capacity permits. Keep the two budgets separate.

## Kubernetes comparison

Kubernetes uses pods as the scheduling unit, Deployments for replicated application rollout, and Services for stable discovery. Its controllers reconcile desired state. The operating model and configuration differ from Swarm, so evaluate team experience and platform requirements before choosing either.

## Review

Explain what happens when a worker node disappears. Identify the spare capacity needed to reschedule tasks and the difference between a running process and a ready application.

## Scheduling scenario

A service requests three tasks across a cluster. When a worker disappears, the manager attempts to schedule replacements on available nodes. If capacity or placement requirements cannot be met, tasks remain pending.

Manager availability depends on quorum. Plan an appropriate manager count for a production cluster and test recovery from a node loss. A single-node exercise cannot demonstrate high availability.

**Worked answer** — If all replicas run on one node, a node failure can interrupt the service. Review placement and spare capacity before claiming tolerance of a node loss.

## Depth review and nearby concepts

### Explain and compare

A Swarm service declares desired state and the manager schedules tasks to reach it. A service is a specification. A task is an individual execution that can be replaced.

### Predict a failure

A node lacks capacity for a replacement task. The service can remain below its desired replica count.

### Implement and verify

Inspect task history and placement in a disposable cluster. Identify the pending task and the missing resource.

### Defend the decision

Compare Swarm services with Kubernetes deployments without assuming their update controls are identical.

Read the related [rolling updates](03-rolling-updates.md) to connect the boundary to the next design choice.

## Public references

- [Docker Swarm Services](https://docs.docker.com/engine/swarm/services/) covers desired service state and update behavior.
- [Docker Rolling Updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) covers service update controls and rollout behavior.
