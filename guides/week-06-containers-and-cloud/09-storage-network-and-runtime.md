# Storage, networking and runtime limits

## Choose the storage lifetime

A container's writable layer belongs to that container. Replacing it can discard the data. A named volume persists independently of a container, a bind mount exposes a host path, and tmpfs keeps temporary data in memory. A volume is not a backup.

| Mount | Example | Operational consequence |
| --- | --- | --- |
| Named volume | Local database files | Preserve the volume during recreation and test restores |
| Bind mount | Local configuration file | Depends on host paths and permissions |
| tmpfs | Temporary scratch data | Consumes memory and disappears when stopped |

Mounting over an existing container directory hides its contents at that path. An empty database after a restart can mean a different volume was mounted. Inspect the mount and project name before changing data.

## Trace a connection

A service on a Compose network resolves another service by name. A request from the proxy to app:3000 uses the container port. A host browser needs a published host port such as 8080:80. Inside a container, localhost refers to that container's own network namespace.

Docker bridge networks are useful for local multi-container applications. Host networking shares the host network namespace where supported and has different port behavior. The none driver disables normal network connectivity. Platform support varies, so confirm the engine and host combination.

## Plan resource use

CPU and memory limits constrain a container's runtime allocation. A memory limit can lead to process termination when the workload exceeds available memory. CPU throttling can increase latency. Set budgets from sustained load tests and observe peak memory, latency, restarts and throttling together.

A restart policy can recover a crashed process but cannot repair a broken dependency or a deterministic startup failure. A health check reports health according to its command. What happens after an unhealthy result depends on the runtime or orchestrator.

## Diagnose a slow service

Suppose an API becomes slow after a deployment. Compare request latency with CPU throttling, memory pressure and database pool wait. If the process is repeatedly terminated, inspect the runtime events and peak memory. If requests fail only through the proxy, check the published port, service name and listening interface. Change one variable at a time and record the outcome.

## Practice

Use the [Compose guide](03-compose-and-storage.md) to trace the local request. Describe which data survives a container replacement and what would happen if the host port were already in use.

## Decision in context

| Question | Application |
| --- | --- |
| What | Choose container storage and runtime limits |
| Who | Application and platform owners |
| When | Before deployment and during diagnosis |
| Where | Mounts, networks and container runtime |
| Why | Preserve required data and bound resource use |
| How | Choose a mount lifetime and trace connections |
| How much | Measure peak memory, CPU throttling and latency |

## Depth review and nearby concepts

### Explain and compare

Mounts determine data lifetime, while network drivers determine connectivity. Resource limits constrain process execution. A memory limit can terminate a process. A CPU limit can throttle it and increase latency.

### Predict a failure

An API stays running but p99 rises after CPU throttling begins under sustained load.

### Implement and verify

Compare latency, CPU throttling and memory peaks across two measured limits. Trace the request separately from host port publishing.

### Defend the decision

Defend a resource budget using observed workload and headroom.

Read the related [container fundamentals](01-container-fundamentals.md) to connect the boundary to the next design choice.

## Public references

- [Docker volumes](https://docs.docker.com/engine/storage/volumes/) describes volume lifetimes and mounts.
- [Docker networking](https://docs.docker.com/engine/network/) describes network drivers.
- [Runtime resource constraints](https://docs.docker.com/engine/containers/resource_constraints/) explains CPU and memory controls.
- [Container restart policies](https://docs.docker.com/engine/containers/start-containers-automatically/) describes restart behavior.

