# 0002 — Route through the Swarm service endpoint

## Status

Accepted for the example.

## Context

The browser needs a stable address while the number of application tasks changes. The proxy is defined in `nginx.conf` and the stack publishes its port.

## Decision

Nginx forwards to the app service name. Swarm provides the service endpoint and distributes connections to its tasks. The proxy does not maintain a list of individual task addresses.

## Alternatives

A static list of task addresses needs updates whenever tasks move. Direct client access to individual tasks couples clients to placement. A platform load balancer may be appropriate when operating across multiple hosts or regions.

## Why this choice

Service discovery reduces stale address management in this small stack. The stable entry point permits task replacement without changing the browser URL. Connection reuse can produce uneven request distribution, so verify behavior with representative traffic.

## Consequences and review

The example has one proxy task and one node. Either can interrupt service. A production design needs a separate availability and placement plan. Test proxy startup, service name resolution and requests after scaling.
