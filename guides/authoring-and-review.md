# Guide quality and review

Use this as an editorial checklist when revising the weekly topics. A guide should teach a decision through a concrete system before summarizing it.

## Reader journey

1. Start with a user problem and the assumptions that matter. Name the system and the boundary being discussed.
2. Define unfamiliar terms at their first use. Explain the mechanism through a request, state change or timeline.
3. Show a concrete example that matches the repository's code or clearly label it as illustrative.
4. Walk through a failure and an edge case. State what the user sees, what is stored and how recovery works.
5. Compare a plausible alternative using the same constraints. Explain the conditions that would change the decision.
6. Finish with a short 5W2H summary and a convention that follows from the example. Quantify workload or capacity only when the number has a stated assumption.
7. Link to a lab that asks the reader to predict, run, inspect and explain a result.

## Review questions

- Can a beginner explain the mechanism before encountering the decision summary?
- Can an experienced engineer identify the invariant and the failure boundary?
- Does the example distinguish observed results from estimates?
- Does each recommendation state where it stops applying?
- Does the lab verify the claim made in the guide, including an important failure path?
- Do commands, file paths and configuration values match the current project?

## Example of a useful claim

The rolling stack has three app tasks and uses start-first replacement with parallelism one. The expected overlap is one additional app task. This is a capacity estimate for the example. It excludes the proxy and runtime overhead. A task starting successfully does not prove that its report response is correct.

The [rolling guide](week-07-deployment-strategies/03-rolling-updates.md) connects this claim to the stack, the release alternatives and the [rehearsal](week-07-deployment-strategies/practice-work/README.md).

## Revision priorities

The numbered guides include a depth review that asks the reader to explain and compare mechanisms, predict a failure, implement a small experiment, and defend the decision. Run the linked practice checks when changing a claim. Companion lessons extend each week with a related topic and a small executable example.

Review the examples again when a workload, dependency or platform version changes. A passing teaching example establishes its stated behavior only. Production decisions still require measurements and verification in the target environment.
