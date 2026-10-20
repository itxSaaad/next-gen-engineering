# Layers and dependency injection

## Start with a change

The checkout lab calculates a discount and saves an order. A new discount threshold should change the calculation and its tests. It should not require changing how an HTTP response is formatted or how an order is stored.

A layer is a responsibility boundary. A controller translates transport input and output. A service coordinates the use case. A repository owns persistence. These can all live in one process.

```mermaid
flowchart LR
  H[HTTP controller] --> S[Checkout service]
  S --> P[Discount policy]
  S --> R[Repository contract]
  R --> D[Database adapter]
```

## Follow the checkout

The [lab solution](practice-work/solution.mjs) exports `calculateTotal`, `thresholdDiscount` and `createCheckout`. The calculation uses integer minor units. The service receives a policy and repository when it is constructed.

```js
const checkout = createCheckout({
  discountPolicy: thresholdDiscount,
  repository: orderRepository
});
const order = await checkout(lines, 'USD');
```

The caller supplies the dependencies at the composition boundary. The service owns the order calculation and calls `repository.save` once. The adapter decides how to persist the order. In the lab, a small in-memory substitute lets the test inspect the saved value.

## Where the transaction belongs

The lab saves one order. A real checkout might reserve capacity and create an order together. If the first write commits and the second fails, the system can lose capacity without creating an order.

Place both writes in one database transaction when they share a database. The use case coordinates the transaction and passes the same transaction context to both repositories. A repository that opens a separate connection can escape that boundary.

An email sent after the commit can fail independently. Record a notification event with the order and let a worker retry delivery. Retrying checkout itself could create a second order.

## Choices and costs

A small read-only handler can call a query module directly. A service becomes useful when rules are shared by HTTP, jobs or multiple adapters. An interface around every trivial function adds navigation without a clear benefit.

An in-memory test proves orchestration behavior. It cannot prove database isolation, constraints or rollback. Add an integration test that forces the second write to fail and checks that the first was rolled back.

## Decision in context

| Question | Checkout example |
| --- | --- |
| What | Separate calculation, use case and persistence |
| Who | Feature engineers own the rule and adapter contracts |
| When | A rule changes or a second entry point needs it |
| Where | Service composition and transaction boundary |
| Why | Prevent transport and storage changes from altering the rule |
| How | Inject the policy and repository at construction |
| How much | One transaction for the writes that must succeed together |

## Practice

Run the [week 01 tests](practice-work/README.md). Change the discount threshold in a copy and predict which assertions change. Then describe the additional integration test needed for a database-backed reservation.

The [architecture review](04-architecture-reviews.md) explains when a boundary is worth its operating cost.

## Depth review and nearby concepts

### Explain and compare

A layer is a responsibility boundary. Dependency injection supplies an implementation at the composition boundary. A direct repository dependency is simple. An interface helps when business logic must be tested independently or implementations vary.

### Predict a failure

A checkout commits an order, then notification fails. Retrying the whole handler may create another order.

### Implement and verify

Separate order persistence from notification intent. In a test, make the notifier fail and assert that the order is not duplicated.

### Defend the decision

Explain why layers can live in one process and why a transaction belongs around the state change.

Read the related [clean code and solid](01-clean-code-and-solid.md) to connect the boundary to the next design choice.

## Public references

- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) covers separating presentation, domain and data responsibilities.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
