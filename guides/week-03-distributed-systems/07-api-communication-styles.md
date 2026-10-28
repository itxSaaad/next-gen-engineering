# Choosing an API communication style

## What changes at the boundary

HTTP describes transport semantics. REST describes an architectural style often implemented with resource-oriented HTTP APIs. GraphQL exposes a typed query and mutation schema. gRPC commonly defines service methods and messages in Protocol Buffers. SOAP defines an XML messaging envelope and processing model. These choices can coexist at different boundaries.

## A worked example

A catalog page needs a product summary and availability. A public resource API can return GET /products/42 and GET /products/42/availability. A page-oriented endpoint can combine the two when latency matters. GraphQL lets a client select fields in a single operation, while resolvers may still generate many backend calls. An internal availability service could expose a typed gRPC method with streaming when the consumer and deployment environment support it. An existing partner may require a SOAP contract and XML envelope.

| Style | Useful when | Cost to manage |
| --- | --- | --- |
| Resource-oriented HTTP | Broad client compatibility and familiar HTTP caching | Version changes, pagination and multiple requests |
| GraphQL | Several clients need different projections of a connected model | Resolver fan-out, query cost and schema evolution |
| gRPC | Typed service-to-service calls or streaming fit both endpoints | Generated clients, transport compatibility and operational tooling |
| SOAP | An existing integration requires its message contract | XML schemas and more verbose messages |

## Decision rules

Start with consumer capabilities and the actual request path. Measure end-to-end latency, payload size and backend calls. For lists, define stable ordering and pagination. Document errors, timeouts and cancellation. A client timeout does not guarantee the server stopped processing a mutation. Use operation IDs when retrying could duplicate effects.

For GraphQL, batch repeated lookups and set explicit query budgets. For streaming, decide how slow consumers and reconnects behave. For HTTP, choose cache behavior based on data freshness and the response contract. Avoid changing an established integration solely to standardize on a favorite protocol.

## Practice

Sketch the catalog request in two styles. Count network and database calls, then describe what happens when availability is slow. Compare with the [week 03 practice](practice-work/README.md).

## Decision in context

| Question | Application |
| --- | --- |
| What | Choose a communication contract |
| Who | API producers and consumers |
| When | When integrating or evolving a boundary |
| Where | Client-to-service or service-to-service |
| Why | Match consumer needs and operational cost |
| How | Compare resource, query, RPC and message contracts |
| How much | Measure calls, payload and latency per user action |

## Depth review and nearby concepts

### Explain and compare

Resource APIs expose resources, GraphQL exposes selectable fields, and RPC exposes named methods. A resource API works well for simple cacheable reads. GraphQL reduces client round trips but can fan out server work.

### Predict a failure

One query requests 50 products and each resolver fetches availability separately.

### Implement and verify

Count 51 backend calls, then batch availability into one lookup and compare the call count.

### Defend the decision

Defend gRPC for a typed internal stream and describe why a public browser client may still use HTTP resources.

Read the related [application and worker responsibilities](05-application-and-worker-responsibilities.md) to connect the boundary to the next design choice.

## Public references

- [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) defines methods and response semantics.
- [GraphQL learning materials](https://graphql.org/learn/) cover schemas and execution.
- [gRPC core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/) describe methods and streaming.
- [SOAP 1.2 messaging framework](https://www.w3.org/TR/soap12-part1/) defines the envelope and processing model.

