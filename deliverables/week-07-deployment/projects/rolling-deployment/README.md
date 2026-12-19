# Rolling deployment example

A small reporting application demonstrates a browser UI, a Node HTTP API, Nginx routing, and a Docker Swarm rolling update. The sample data is read-only and identical in every replica. It deliberately avoids a database so the rollout behavior is easy to observe.

Read the [architecture rationale](docs/architecture-rationale.md) before running the exercise. It records the alternatives, failure modes, costs and review triggers behind the deployment choices.

## Components

```mermaid
flowchart LR
  B[Browser] --> N[Nginx proxy]
  N --> V[Swarm app service]
  V --> A[App task 1]
  V --> C[App task 2]
  V --> D[App task 3]
```

The proxy forwards to the service name. Swarm's service endpoint distributes connections to tasks. Long-lived connections can make distribution uneven. The page shows the version and instance returned by one request, which can vary between requests.

## Local development

Use Node 22 or later. There are no third-party application dependencies.

```sh
npm test
npm start
```

Open http://localhost:3000. The report list supports category filtering and cursor pagination. The browser ignores stale responses when a filter changes while a request is in flight.

## Compose

With a running Docker engine, run the following from this directory.

```sh
docker compose up --build
```

Open http://localhost:8080. Compose builds the app and starts the proxy. Use `docker compose logs` for output and `docker compose down` to stop this example. Compose is the local two-service environment and does not exercise Swarm rolling updates.

## Single-node Swarm exercise

This example assumes a disposable, single-node Swarm manager with a running Docker engine, Node, npm and a POSIX shell. Swarm initialization changes the Docker engine's mode. Check the current environment before initializing a new Swarm. Do not run this example against an existing shared or production cluster.

On a fresh disposable engine, initialize Swarm with `docker swarm init`. Then run the deployment script from a POSIX shell.

```sh
sh scripts/deploy.sh v1
sh scripts/deploy.sh v2
docker service ps rolling-report_app
docker service inspect rolling-report_app --format '{{json .UpdateStatus}}'
```

The script tests the app, builds a tagged image locally, deploys the stack, and waits for the expected replica count and version through the proxy. The stack uses three app replicas and updates one at a time. Start-first replacement needs capacity for an extra task.

Watch repeated requests to http://localhost:8080/api/meta during the second deployment. Mixed versions are expected during the transition. A single successful response does not prove that every request or replica is healthy.

## Rollback

If an update fails its task monitoring window, Swarm is configured to roll back. For a behavioral regression, inspect the update state and use the service rollback command on this disposable stack.

```sh
docker service rollback rolling-report_app
docker service ps rolling-report_app
```

Verify the version, response behavior and replica count after rollback. The next stack deployment can reapply the version in the supplied configuration. Keep the intended release record consistent with the rollback decision.

## Pipeline

The repository workflow runs tests for changes to this example. A manual workflow dispatch runs tests by default. Select the deploy input to also run deployment on a self-hosted Linux runner labeled `swarm-manager`. That runner must have Node, npm, Docker, a POSIX shell, and access to the disposable single-node manager. The runner's Docker engine must be the one serving port 8080.

The example uses local image tags and intentionally rejects multi-node clusters. A multi-node design needs an image distribution strategy and a release process that preserves immutable artifact references. The workflow has not been run against a live runner here.

## Failure exercises

- Stop an app task in the disposable environment and observe replacement. Confirm the proxy still serves requests.
- Introduce an app version that fails its health check, deploy it, and inspect rollback behavior.
- Compare response latency and errors during replacement with the baseline.
- Review a schema change that would break the old version. Real systems need compatible migrations and a separate data recovery plan.

## Cleanup

After checking the stack name and confirming it belongs to this exercise, `docker stack rm rolling-report` removes its services and stack resources. Image tags remain on the engine. Leave the Swarm mode only if the engine was created for this exercise and no other workloads depend on it.

## Limitations

The example has no persistent business data, external dependencies, production telemetry, or multi-node image distribution. A successful health check establishes process readiness for this example. Real readiness checks and release verification must reflect the application's dependencies and user journeys.
