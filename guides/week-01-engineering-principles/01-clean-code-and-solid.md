# Clean code and SOLID

## Decision brief

| Question | Application |
| --- | --- |
| What | Business rules and SOLID boundaries |
| Who | Feature engineers and reviewers |
| When | When a rule changes or a second policy appears |
| Where | Domain modules and their tests |
| Why | Limit the spread of changes to calculations |
| How | Separate pure rules from I/O and test policy contracts |
| How much | One policy per real variation, with boundary tests |

**Choice** — Keep rounding in the domain policy and inject a second policy only when needed.

**Trade-off** — A single function is simpler for one stable rule, while a policy contract costs an extra indirection.

**Rule and best practice** — Name rules by business intent and test currency and threshold boundaries.

Continue with [Layers and dependency injection](02-layers-and-dependencies.md) and the [week 01 practice](practice-work/README.md).

Code is maintainable when a change has a predictable location and its consequences can be tested. Prefer names that describe domain intent, small cohesive functions, explicit error outcomes, and tests at behavior boundaries. A comment is useful when it explains a constraint that the code cannot express.

## Five principles in practice

| Principle | Example and decision |
| --- | --- |
| Single responsibility | Keep invoice calculation separate from formatting so a layout change cannot alter totals. |
| Open/closed | Add a new discount policy through a small interface when multiple policies actually exist. |
| Liskov substitution | Every price policy must honor the same rounding and currency contract. |
| Interface segregation | A reporting reader should not depend on write operations it never uses. |
| Dependency inversion | Order rules depend on an order repository contract, with the database adapter supplied externally. |

## Coupling and cohesion

A module with closely related responsibilities has high cohesion. Loose coupling limits knowledge of other modules to stable contracts. A service that reads a database connection's internal fields is tightly coupled even when it lives in a separate directory. A contract can reduce that dependency, but an interface around every function creates navigation overhead.

Consider a cart total function that also sends email. A failed email could obscure whether the total was saved. Separate calculation from persistence and notification, then define what happens if notification fails after the save.

## Review exercise

Change a discount rule in a small checkout example. Identify which tests should change, which modules should remain untouched, and whether an abstraction is justified by a second real use case.

## Production scenario

A checkout calculation grows to include regional taxes, discounts and shipping. Put monetary arithmetic in a pure function using integer minor units or a decimal type. Specify rounding at each boundary and test zero quantities, boundary thresholds, negative inputs and currency mismatches. The controller translates invalid input into a clear client response.

When a second discount policy arrives, extract a policy contract that accepts the same context and returns an adjustment. Test every implementation against shared contract cases. Avoid a policy hierarchy until the variations are known.

**Worked answer** — A tax change should affect the tax policy and its tests. The persistence adapter and page rendering should remain unchanged unless their contracts change.

## Depth review and nearby concepts

### Explain and compare

A pure pricing rule takes inputs and returns a result without performing I/O. A policy interface helps when callers genuinely need interchangeable rules. A function is easier to follow for one rule. An injected policy pays for itself when multiple policies share a contract.

### Predict a failure

A 10% discount on 1,005 minor units produces a fractional minor unit. Different rounding locations can disagree.

### Implement and verify

Write tests for 0, 999, 1,000 and 1,005 units using a stated rounding rule. Keep formatting outside the calculation.

### Defend the decision

Choose a policy object only if the variation is real. Show which tests change when a new discount is introduced.

Read the related [layers and dependencies](02-layers-and-dependencies.md) to connect the boundary to the next design choice.

## Public references

- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) covers separating presentation, domain and data responsibilities.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) covers balancing fast tests with integration and end-to-end checks.
