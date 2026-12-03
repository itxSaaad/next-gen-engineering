# Compose, storage and networking

## Follow a local request

The [rolling deployment project](../../deliverables/week-07-deployment/projects/rolling-deployment/README.md) runs an app and Nginx with Compose. The browser opens host port 8080. Docker forwards that port to the proxy container's port 80. Nginx forwards the request to the app service on port 3000.

```mermaid
flowchart LR
  B[Browser on host] -->|localhost 8080| P[Nginx port 80]
  P -->|app port 3000| A[App container]
```

The service name resolves on the Compose project network. Inside the proxy, `localhost` refers to the proxy container. It does not refer to the app or the host.

## Read the project configuration

The project's Compose file builds the app from its Dockerfile. The proxy mounts the local Nginx configuration and publishes the host port. The app does not need a published host port for the proxy to reach it.

```yaml
services:
  app:
    build:
      context: .
      args:
        APP_VERSION: local
  proxy:
    image: nginx:stable-alpine
    ports:
      - "8080:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - app
```

The build context is the project directory. The bind mount makes the host configuration available at the container path. The `depends_on` list establishes startup ordering. It does not prove that the app is ready to serve requests.

## Add persistence deliberately

The example uses read-only data in the app. A database-backed variant needs storage whose lifetime exceeds a container's writable layer. A named volume can hold local PostgreSQL data across container replacement. The mount target must match the database image's data directory.

A bind mount is convenient for editing a host file. It depends on a host path and can behave differently across environments. A named volume is managed by the engine and remains after a normal Compose down. Removing the volume removes its data. A volume is not a backup.

## Diagnose a failed request

If the browser cannot load the page, inspect the Compose service state and logs. Check the published host port, the proxy target and whether the app listens on its container interface. If the app is running but not ready, inspect its readiness response and startup logs. A dependency can also fail after startup, so the app needs bounded recovery behavior.

When a database appears empty after recreation, check the actual volume name and mount target before changing anything. A different Compose project name can create a different named volume. Preserve the original while investigating.

## Decision in context

| Question | Answer |
| --- | --- |
| What | Repeatable local service wiring |
| Who | Application developers maintain the Compose file |
| When | Running the app and its dependencies locally |
| Where | Project network, host port and volume mounts |
| Why | Keep service addresses and persistence explicit |
| How | Resolve services by name and mount durable data separately |
| How much | The example publishes one host port and runs two services |

## Practice

Follow the [week 06 lab](practice-work/README.md). Trace a browser request and inspect the service state. Explain what would change if a database were added and which data would survive a container replacement.

See [networking and orchestration](07-orchestration-and-networking.md) for the differences between Compose, Swarm and Kubernetes.

## Depth review and nearby concepts

### Explain and compare

Compose wires services, networks and mounts for a local application. Readiness is a separate condition. A named volume survives ordinary container replacement. A bind mount depends on a host path.

### Predict a failure

Changing the Compose project name selects a different named volume and the database appears empty.

### Implement and verify

Inspect the actual mount and project name before changing data. Recreate the container while retaining the same volume.

### Defend the decision

Explain why a volume is not a backup and why depends_on alone does not prove readiness.

Read the related [storage network and runtime](09-storage-network-and-runtime.md) to connect the boundary to the next design choice.

## Public references

- [Compose Startup Order](https://docs.docker.com/compose/how-tos/startup-order/) covers dependency ordering and readiness conditions.
- [Docker Volumes](https://docs.docker.com/engine/storage/volumes/) covers volume lifetimes and mounting.
