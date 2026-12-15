# Blue-green and release controls

## Decision brief

| Question | Application |
| --- | --- |
| What | Release strategy and feature exposure |
| Who | Product and release owners |
| When | When comparing rollout risks and spare capacity |
| Where | Deployment platform, proxy and feature configuration |
| Why | Choose a release mechanism matching the failure and recovery needs |
| How | Compare rolling, blue-green and canary against the same workload |
| How much | Estimate overlapping capacity and rollback time for each option |

**Choice** — Use blue-green when a rapid switch justifies duplicate capacity.

**Trade-off** — Rolling uses less spare capacity but exposes mixed versions.

**Rule and best practice** — Plan connection draining and shared data compatibility.

Continue with [Release pipeline and operational verification](05-release-pipeline.md) and the [week 07 practice](practice-work/README.md).

Blue-green deployment maintains two environments or service versions. Traffic moves from the active version to the prepared version after verification. The previous version can remain available for a controlled return of traffic.

## Compare approaches

| Approach | Benefit | Cost |
| --- | --- | --- |
| Rolling | Reuses capacity gradually | Old and new versions coexist during rollout |
| Blue-green | Clear traffic switch and quick return | Requires overlapping capacity and careful state compatibility |
| Canary | Exposes a small portion of traffic first | Requires meaningful traffic selection and measurements |

## Proxy switching

For a blue-green design, run both versions behind a proxy and direct the active upstream to the chosen version. Validate the candidate with representative requests before switching. Observe error rate and latency after the switch. Existing long-lived connections may continue until drained.

## Feature flags

A feature flag can separate code deployment from feature exposure. Define an owner, default behavior, and removal date. Test both flag states and ensure the fallback remains compatible with stored data. A flag cannot reverse a destructive migration.

## Decision exercise

Choose a strategy for a small API with limited spare capacity, then for a service that needs a rapid traffic switch. Explain cost, rollback time, data compatibility and the evidence needed to proceed.

## Choosing a strategy

A rolling update needs less duplicate capacity but exposes mixed versions. Blue-green keeps a prepared environment and switches traffic after verification. Canary releases compare a small cohort with the baseline before expansion.

For blue-green, define how the proxy changes its active upstream and how long the previous environment remains available. Existing connections can outlive the switch. Shared data and messages must remain compatible.

**Worked answer** — A new version changes a message format. Keep readers compatible with both formats before publishing the new one, regardless of the traffic-switch strategy.

## Depth review and nearby concepts

### Explain and compare

Blue-green maintains two environments for a controlled traffic switch. Rolling replaces instances incrementally. Canary exposure can reveal regressions with a small traffic share. It needs meaningful per-version measurements.

### Predict a failure

A canary has low traffic and passes health checks but never exercises the failing report path.

### Implement and verify

Define a representative request and a minimum observation window. Compare error and latency by version before promotion.

### Defend the decision

Explain how shared state and data compatibility constrain all three strategies.

Read the related [rolling updates](03-rolling-updates.md) to connect the boundary to the next design choice.

## Public references

- [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) covers replica replacement and deployment status.
- [Docker Rolling Updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) covers service update controls and rollout behavior.
