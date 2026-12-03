# Container lifecycle commands

## Decision brief

| Question | Application |
| --- | --- |
| What | Container lifecycle commands |
| Who | Local application developers |
| When | When starting, inspecting or stopping a local example |
| Where | The current Compose project and Docker engine |
| Why | Know which commands change runtime state |
| How | List and inspect containers before stopping the named example |
| How much | Check project name and published ports before each operation |

**Choice** — Use targeted stop and removal for disposable containers.

**Trade-off** — Broad cleanup is faster but can remove unrelated local resources.

**Rule and best practice** — Check persistence before removing containers or volumes.

Continue with [Container networking and orchestration](07-orchestration-and-networking.md) and the [week 06 practice](practice-work/README.md).

Use a disposable local example to learn the difference between an image and a running container. Replace the sample image name with one built from the local example.

## Inspect and run

```sh
docker image ls
docker build -t report-api:local .
docker run --name report-api-local -p 3000:3000 report-api:local
```

The foreground command streams application output. In another terminal, inspect running and stopped containers.

```sh
docker ps
docker ps -a
docker logs report-api-local
docker inspect report-api-local
```

Inspection shows configuration and runtime details. Treat output from real environments carefully because configuration can contain private values.

## Stop and remove

```sh
docker stop report-api-local
docker rm report-api-local
```

Stopping preserves the container's writable layer. Removing it discards that layer. Check whether any required data is in a named volume before removing a container.

## Compose

```sh
docker compose up --build -d
docker compose ps
docker compose logs --tail 100
docker compose down
```

The commands operate on the Compose project in the current directory. A named volume normally survives down. Review the volume lifecycle before any cleanup that removes persistent data.

## Exercise

Change one application file, rebuild, and compare the build steps with the previous run. Restart the database and observe how the API handles a temporarily unavailable dependency.

## Interpreting results

A container in the exited state may have completed normally or failed. Inspect its exit code and logs. A running state only establishes that the process is alive. Request the application readiness endpoint to verify its intended behavior.

Compose commands use the project context from the current directory and configuration. Check the project name before stopping services or removing resources.

**Worked answer** — If a host port is already in use, identify the existing listener and choose an available host port. The application can continue listening on its original container port.

## Depth review and nearby concepts

### Explain and compare

Container lifecycle commands answer different questions about images, running containers and stopped containers. A container restart reuses its writable layer. Recreating a container can discard that layer.

### Predict a failure

An operator sees no running container and assumes the application was never started. It may have exited.

### Implement and verify

Inspect all containers and the stopped container's logs and exit status. Compare with the image list.

### Defend the decision

Explain which state survives restart, recreation and removal of a named volume.

Read the related [container fundamentals](01-container-fundamentals.md) to connect the boundary to the next design choice.

## Public references

- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/) covers build instructions and runtime command behavior.
- [Docker Networking](https://docs.docker.com/engine/network/) covers network drivers and container connectivity.
