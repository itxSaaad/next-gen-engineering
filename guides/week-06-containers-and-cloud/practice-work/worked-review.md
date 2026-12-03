# Week 06 — Container and cloud review

## Deliverable

The [container exercise](README.md) uses the [rolling deployment application](../../../deliverables/week-07-deployment/projects/rolling-deployment/README.md) in Compose mode. Its Dockerfile packages the Node application. Compose starts the app and Nginx proxy on a shared network.

## Decisions

Use a service name for the proxy target and publish one host port for the browser. The application has no durable writes, so the example needs no data volume. A database-backed variant would require persistent storage and a tested recovery plan.

## Cloud comparison

An ECS task on Fargate can run a container without managing the host fleet. EC2 offers host control with greater operational responsibility. EKS is appropriate when Kubernetes capabilities and team experience justify the added complexity. Lambda fits bounded event-driven work when its limits match the workload.

## Verification

Run the project tests, start Compose, open the report page and inspect service status. Stop only this Compose project. Explain how a dependency restart differs from a build failure and why a single host cannot survive host loss.
