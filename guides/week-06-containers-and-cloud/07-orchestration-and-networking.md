# Container networking and orchestration

## Decision brief

| Question | Application |
| --- | --- |
| What | Networking and orchestration |
| Who | Platform engineers and application owners |
| When | When moving from local services to a cluster |
| Where | Compose networks, Swarm services and Kubernetes workloads |
| Why | Understand discovery and scheduling boundaries |
| How | Trace host port, container port, service name and storage separately |
| How much | Budget one spare task for start-first updates where capacity permits |

**Choice** — Use Compose for local development and select orchestration for deployment needs.

**Trade-off** — Kubernetes offers a broad ecosystem with greater operating complexity.

**Rule and best practice** — Test dependency restarts and task placement on the chosen platform.

Continue with [Container fundamentals](01-container-fundamentals.md) and the [week 06 practice](practice-work/README.md).

## Beginner — distinguish endpoints

A container has its own network namespace. A process listening on container port 3000 can be published on host port 8080. Other Compose services use the service name and container port. Localhost inside a container refers to that container.

## Practicing engineer — connect services

Compose creates a project network for the local services. An API can connect to a database using its service name. A named volume preserves database files across container replacement. A bind mount depends on a host path and is useful for local editing.

Startup order does not establish readiness. A database can be running before it accepts queries. Use bounded application retries and a meaningful readiness check. Test a dependency restart after the system is already serving traffic.

## Architect — choose the platform

Compose describes a local multi-container environment. Swarm schedules service replicas and manages rolling task replacement. Kubernetes reconciles workloads such as Deployments and provides Services for stable discovery. Each platform has different operational responsibilities.

For a managed cloud deployment, compare ECS tasks on EC2 or Fargate with Kubernetes workloads on EKS. Measure resource use, startup time, operator experience and cost. Network paths, storage and external dependencies remain part of the design.

## Worked review

An API reaches its database from the host but fails inside the container. Check the configured hostname and port from the container's perspective. Verify both services share the intended network and that the database is ready. Preserve the existing volume during investigation.

## Depth review and nearby concepts

### Explain and compare

Service discovery resolves a service endpoint. An orchestrator reconciles desired workload state. Compose runs local services. Swarm and Kubernetes add scheduling and reconciliation with different controls.

### Predict a failure

A service name resolves but the target process is still starting. Name resolution alone cannot prove readiness.

### Implement and verify

Draw the client-to-service path and distinguish host-published ports from container ports. Test startup and dependency loss.

### Defend the decision

Defend the platform choice against operational ownership and actual availability needs.

Read the related [storage network and runtime](09-storage-network-and-runtime.md) to connect the boundary to the next design choice.

## Public references

- [Docker Swarm Services](https://docs.docker.com/engine/swarm/services/) covers desired service state and update behavior.
- [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) covers replica replacement and deployment status.
