# Container troubleshooting scenarios

## Decision brief

| Question | Application |
| --- | --- |
| What | Container failure diagnosis |
| Who | Application and platform maintainers |
| When | When a container exits or data appears missing |
| Where | Runtime logs, service network and volumes |
| Why | Distinguish process, dependency and storage failures |
| How | Check process exit, readiness, hostname and mount target in order |
| How much | Measure recovery time after a dependency restart |

**Choice** — Inspect existing state before changing a volume.

**Trade-off** — Recreating everything can hide the original failure and risk data.

**Rule and best practice** — Preserve persistent volumes and verify backups before changes.

Continue with [Container lifecycle commands](06-container-commands.md) and the [week 06 practice](practice-work/README.md).

## Image builds slowly

Inspect which build step is repeated. If application files are copied before dependency installation, a small code change can invalidate the dependency layer. Copy the dependency manifests first and compare the next build. Keep the build context small.

## Container starts and exits

Inspect the process output and exit status with `docker compose logs` and `docker compose ps`. Confirm the intended command runs in the foreground and that required configuration is present. A successful image build does not prove the application can start.

## Application cannot reach its database

Check whether both services are on the same Compose network and whether the application uses the database service name. Inside a container, localhost refers to that container. Confirm the database is ready and test the application again after a bounded startup delay.

## Data disappears after recreation

Check whether the database writes to the intended named volume. Container writable layers disappear when containers are removed. Before changing volume definitions, identify the existing data and test a backup restoration path.

## Cloud sizing exercise

A report worker consumes substantial memory while generating files. Compare a memory-optimized instance with smaller parallel workers. Measure peak memory per job, completion time and total cost. Include the database connection budget when increasing worker count.

## Incident exercise

A container is running but requests fail after a database restart. Check application logs, connection-pool behavior and readiness. A stale connection may need replacement, while unbounded retries can delay recovery.

Verify that the application reconnects within a bounded time and that queued work remains visible. Compare the recovery time with the service objective.

**Worked answer** — If a recreated database appears empty, inspect the mounted volume and database directory before changing anything. Restore from a verified backup only after identifying the actual data location.

## Depth review and nearby concepts

### Explain and compare

Container diagnosis follows the path from process startup through network reachability to dependencies. A restart can recover a transient exit. A deterministic configuration error repeats on every restart.

### Predict a failure

A proxy calls localhost for the app and receives a refusal because localhost is the proxy itself.

### Implement and verify

Trace the service name and port from the proxy. Check process state and listening address, then test the intended connection.

### Defend the decision

Explain how to separate a missing mount from an application that cannot start.

Read the related [compose and storage](03-compose-and-storage.md) to connect the boundary to the next design choice.

## Public references

- [Docker Restart Policies](https://docs.docker.com/engine/containers/start-containers-automatically/) covers restart behavior after container exits.
- [Docker Resource Constraints](https://docs.docker.com/engine/containers/resource_constraints/) covers CPU and memory limits.
