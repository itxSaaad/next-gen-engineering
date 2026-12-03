# Week 06 — Container lifecycle

## Read first

Read [containers and cloud](../README.md). Identify the image, running container, published port, service name and persistent volume.

## Task

1. Open the [application project](../../../deliverables/week-07-deployment/projects/rolling-deployment/README.md) and run its tests.
2. From the project directory run `docker compose up --build` on a local Docker engine.
3. Open the application on port 8080 and inspect the Compose service state.
4. Stop this example with `docker compose down` from the same directory.

## Expected evidence

The browser displays reports and instance details. The proxy forwards to the app service. Record the image build and startup behavior. The example has no persistent database, so use the [storage guide](../03-compose-and-storage.md) to reason about a stateful service.

## Explain

Compose starts the local services. Swarm scheduling and rolling replacement are the next week's exercise. Explain why a running process may still be unready.
