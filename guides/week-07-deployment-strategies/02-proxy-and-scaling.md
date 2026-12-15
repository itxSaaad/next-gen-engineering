# Reverse proxy and scaling

## Decision brief

| Question | Application |
| --- | --- |
| What | Proxy routing and scaling |
| Who | Application and platform engineers |
| When | When traffic or replica count changes |
| Where | Nginx, Swarm service endpoint and app tasks |
| Why | Keep a stable client entry point as tasks change |
| How | Forward to the service and measure per-task traffic |
| How much | Increase replicas only within downstream connection budgets |

**Choice** — Use the service endpoint for this example.

**Trade-off** — Direct upstream lists give finer control but need discovery updates.

**Rule and best practice** — Drain in-flight requests and verify routing after scale-down.

Continue with [Rolling updates and rollback](03-rolling-updates.md) and the [week 07 practice](practice-work/README.md).

A reverse proxy receives client requests and forwards them to application instances. Nginx can serve as a reverse proxy and load balancer. A stable entry point lets the service change its replica count without changing client addresses.

```mermaid
flowchart LR
  C[Clients] --> P[Nginx proxy]
  P --> A[Application replica 1]
  P --> B[Application replica 2]
  P --> D[Application replica 3]
  A --> S[(Shared data store)]
  B --> S
  D --> S
```

## Request distribution

Round robin distributes requests across available upstreams. A least-connections policy can help when request durations vary. Connection reuse and long-lived requests affect observed distribution. Confirm how the proxy discovers changed tasks and removes unavailable targets.

## Scaling example

In a Swarm environment, an operator can adjust a service's desired replica count with `docker service scale <service>=4`. Replace the placeholder with the deployed service name. Inspect task placement and application readiness after scaling. A scale-down may interrupt work unless instances stop accepting new requests and drain in-flight work.

## Bottlenecks

An API with local session state may behave differently across replicas. Keep required shared state in an appropriate shared store. More replicas also increase database connections. Measure pool wait, response latency, and downstream capacity before scaling.

## Exercise

One replica handles long exports while others are idle. Explain how moving exports to workers changes request distribution and the capacity model.

## Routing behavior

In Swarm, the proxy can forward to a service virtual address that distributes connections to tasks. Nginx and Swarm can each affect balancing. Verify name resolution and connection reuse in the actual topology.

A long-lived connection can remain on one task while new connections distribute differently. Measure per-task requests and latency before concluding that balancing is broken.

**Worked answer** — Scaling the API from three to six tasks doubles its possible pool connections. Recalculate database headroom before increasing replicas.

## Depth review and nearby concepts

### Explain and compare

A reverse proxy forwards requests to a backend endpoint. Service discovery and connection distribution affect where requests land. Connection-level balancing can distribute long-lived connections unevenly. Request-level balancing has different overhead.

### Predict a failure

Three replicas receive 60%, 25% and 15% of requests because a few connections remain open.

### Implement and verify

Measure requests per instance and connection duration. Compare fresh connections with reused connections in a local exercise.

### Defend the decision

Explain why adding replicas cannot resolve a saturated shared database.

Read the related [swarm fundamentals](01-swarm-fundamentals.md) to connect the boundary to the next design choice.

## Public references

- [Docker Swarm Services](https://docs.docker.com/engine/swarm/services/) covers desired service state and update behavior.
- [Docker Networking](https://docs.docker.com/engine/network/) covers network drivers and container connectivity.
