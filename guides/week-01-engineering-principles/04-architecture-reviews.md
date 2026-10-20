# Architecture reviews and technical debt

## Decision brief

| Question | Application |
| --- | --- |
| What | Architecture decisions and technical debt |
| Who | Technical leads and feature owners |
| When | When a choice changes cost or failure behavior |
| Where | Design records and review discussions |
| Why | Make assumptions and reversal costs visible |
| How | Compare options against the same workload and record the owner |
| How much | One short record per consequential decision |

**Choice** — Keep a modular service until independent ownership or scaling warrants a split.

**Trade-off** — A service split isolates deployment but creates network and operational costs.

**Rule and best practice** — Record evidence, rejected alternatives and a revisit trigger.

Continue with [Worked system design review](05-worked-design-review.md) and the [week 01 practice](practice-work/README.md).

A senior review begins with the problem, constraints, and evidence. Ask what user outcome matters, what is already deployed, and what failure would cost. Record the decision and the conditions that would trigger a revisit.

## Decision record

For a report export, synchronous generation is simple but ties up a request while a large file is built. A queued job returns a job ID and lets the client poll for completion. The extra state and operational work are justified when export duration exceeds the request budget.

Write down the context, options, decision, consequences, owner, and review date. Include an exit plan if the decision is hard to reverse.

## Technical debt

Debt is a deferred cost. A duplicated query may be acceptable during a time-limited experiment. If the copies begin to diverge, consolidate the shared rule and add a regression test. Track the impact and the trigger for action rather than assigning every imperfection the same priority.

## Leadership practice

Give feedback against a concrete behavior and its impact. When a dependency is blocked, communicate the owner, next action, and expected update. Rotate facilitation, collect open questions, and summarize decisions after a design discussion. A useful daily update names completed work, evidence, next steps, and blockers.

## Review exercise

Review a proposed service split. Ask which independent scaling or ownership need warrants the network boundary, how failures propagate, and whether a modular monolith would meet the current requirements.

## Example decision record

For a report export, document the current request deadline, observed generation duration, options and expected operating cost. Choose a durable job if generation regularly exceeds the deadline. Record the consequence that users need a progress view and operators need backlog monitoring.

A review should distinguish a measured issue from a hypothesis. Ask for a trace or test that supports a bottleneck claim. Capture unresolved assumptions and assign an owner to verify them.

**Leadership scenario** — Two engineers disagree over a service split. Have each describe the independent scaling or ownership benefit, the new failure modes and the migration cost. Agree on a reversible experiment and a decision date.

## Depth review and nearby concepts

### Explain and compare

An architecture decision record captures context, options, consequences and the conditions for revisiting a decision. A short record suits a reversible choice. A wider review is useful when multiple teams depend on the contract.

### Predict a failure

A shared library change breaks an older consumer even though the new service passes its own tests.

### Implement and verify

List consumers and run a compatibility test against the old contract. Record the rollout and rollback constraints.

### Defend the decision

Explain the difference between a decision record and a task list. Defend when a review needs wider participation.

Read the related [worked design review](05-worked-design-review.md) to connect the boundary to the next design choice.

## Public references

- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html) covers separating presentation, domain and data responsibilities.
- [Handling Overload](https://sre.google/sre-book/handling-overload/) covers overload signals, rejection and capacity protection.
