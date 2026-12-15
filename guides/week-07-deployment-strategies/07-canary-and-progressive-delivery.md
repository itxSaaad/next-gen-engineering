# Canary releases and progressive delivery

## Decision in context

| Question | Application |
| --- | --- |
| What | Expose a new version to a limited population |
| Who | Release and product owners |
| When | When a release needs measured traffic exposure |
| Where | Routing, telemetry and release controls |
| Why | Limit the impact of a behavioral regression |
| How | Increase traffic in stages with explicit gates |
| How much | Measure errors, latency and sample size per version |

## Compare release controls

Rolling updates replace instances gradually. A canary controls which traffic reaches the new version. Blue-green maintains separate environments and switches traffic between them. These approaches can be combined when routing and observation support them.

## Worked promotion

A service handles 200 requests per second. A 5% canary receives about 10 per second, or roughly 3,000 in five minutes if traffic is steady. Compare errors and latency for equivalent routes and cohorts. A rare report path may still receive too few requests to assess.

## Set decision gates

Define baseline, minimum observations, acceptable error and latency changes, and a maximum observation time. Pause when evidence is insufficient. Shift traffic back if a regression crosses the agreed threshold. Keep old versions compatible with shared data and messages throughout the rollback window.

## Exercise and expected result

Simulate a canary with a higher error rate only on one route. Compare route-level metrics against aggregate metrics. Explain how a low-volume route can hide a regression and what extra test or observation would justify promotion.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [Canary Release](https://martinfowler.com/bliki/CanaryRelease.html)
- [Kubernetes deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

