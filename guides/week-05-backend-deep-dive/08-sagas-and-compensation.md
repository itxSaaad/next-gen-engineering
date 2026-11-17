# Sagas and compensating actions

## Decision in context

| Question | Application |
| --- | --- |
| What | Coordinate a multi-step business process |
| Who | Domain and service owners |
| When | When work spans independent transactions |
| Where | Durable workflow state and participants |
| Why | Recover from partial completion |
| How | Record steps and run explicit compensations |
| How much | Measure stuck workflows and recovery time |

## Understand the boundary

A saga coordinates a sequence of local transactions. Each step commits in its own system. If a later step fails, a compensating action can offset an earlier effect. Compensation is a business operation and may not restore the exact previous state.

## Worked reservation

An order reserves inventory, then requests shipment. Shipment fails before dispatch. The workflow releases the reservation and marks the order failed. If the release response disappears, retry with the same operation ID and reconcile the recorded outcome.

## Compare approaches

One database transaction is simpler when all changes share a database and can commit together. An orchestrator records workflow progress and commands participants. Choreography uses events to trigger steps and can make the overall sequence harder to trace. An outbox reliably records publication intent with a local commit and complements either approach.

## Exercise and expected result

Simulate reservation success followed by shipment timeout. First determine whether shipment happened before releasing stock. If the result remains unknown, keep the workflow in a review state. Explain which actions are reversible and how an operator resolves a failed compensation.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [Saga pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
- [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)

