# Compose readiness and release artifacts

## Separate startup from readiness

Compose creates services and starts dependencies in dependency order. A short depends_on declaration does not wait for a database to accept queries. A healthcheck and the service_healthy condition can gate initial startup. The application still needs to recover if the database becomes unavailable later.

~~~yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_PASSWORD: local-example-only
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
    volumes:
      - db-data:/var/lib/postgresql/data
  app:
    build: .
    depends_on:
      db:
        condition: service_healthy
volumes:
  db-data:
~~~

This is a local learning example. The app must implement bounded connection attempts and report whether it can serve requests. pg_isready indicates server availability and does not validate application schema or completed migrations. A production deployment needs its own configuration and migration process.

## Follow the lifecycle

Build the app image, start the services and inspect their state. If the database becomes unavailable after startup, observe whether the app recovers or returns a controlled temporary failure. Stop and recreate a container while preserving its named volume. Confirm that the database still contains the expected data.

A local Compose build is convenient for iteration. A release pipeline should test the built artifact, publish it to a registry, and promote the same immutable image reference through environments. A tag can move. Record the digest and the corresponding source revision so the previous artifact can be identified during rollback.

## Troubleshooting

A healthy database with a failing app can indicate an incorrect database name, missing schema or startup race. Inspect the app's readiness result and logs. A changed Compose project name can select a different volume. Check the actual mount before deciding data was lost.

## Trade-offs

A single Compose host is straightforward for local development. A multi-node orchestrator adds scheduling and recovery capabilities with additional operational responsibilities. Neither startup ordering nor an image digest proves the new version handles real requests correctly.

## Decision in context

| Question | Application |
| --- | --- |
| What | Coordinate startup and identify release artifacts |
| Who | Application and release owners |
| When | During local startup and promotion |
| Where | Compose services and image registry |
| Why | Reduce startup races and identify the tested build |
| How | Gate initial startup on health and promote a digest |
| How much | Measure startup time and dependency recovery |

## Depth review and nearby concepts

### Explain and compare

Compose dependency conditions can gate initial startup. Runtime recovery remains the application's responsibility. A health check measures a specific condition. A running process can still be unable to serve requests.

### Predict a failure

The database passes pg_isready while the required application schema has not been applied.

### Implement and verify

Check application readiness separately, then interrupt the dependency after startup in a disposable environment.

### Defend the decision

Explain why the same tested image digest should be promoted between environments.

Read the related [dockerfile instructions and stages](08-dockerfile-instructions-and-stages.md) to connect the boundary to the next design choice.

## Public references

- [Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/) explains dependency conditions.
- [Compose deploy specification](https://docs.docker.com/reference/compose-file/deploy/) describes deployment settings and implementation considerations.
- [Docker Hub and registries](https://docs.docker.com/docker-hub/) introduces image distribution.
- [Rolling updates](../week-07-deployment-strategies/03-rolling-updates.md) follows a release across replicas.

