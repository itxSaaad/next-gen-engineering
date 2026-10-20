# Week 01 — Business rules and dependency injection

## Read first

Read [engineering principles](../README.md), especially clean code, layers and requirements. Explain what changes when a discount policy changes and which layer owns the rule.

## Task

1. Calculate an order total in integer minor units. Reject negative quantities and mixed currencies.
2. Inject a discount policy into a checkout service and a repository into the service.
3. Test a normal order, a threshold boundary, an invalid order and a repository failure.

## Worked example

The [solution](solution.mjs) separates the pure calculation from persistence. Run `node --test solution.test.mjs` from this folder with Node 22 or later. The repository is an in-memory substitute for the lab.

## Verify and explain

Change the discount threshold in a copy of the policy. Identify the tests that change. Explain why the database adapter still needs integration tests in a real system. The [assigned design](../../../deliverables/week-01-engineering-principles/architecture-submission.md) applies the same boundaries to a document review flow.
