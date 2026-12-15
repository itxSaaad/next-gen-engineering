# Release pipeline and operational verification

## Decision brief

| Question | Application |
| --- | --- |
| What | Build and deployment pipeline |
| Who | Release engineers and application owners |
| When | When a version moves from source to a running service |
| Where | Test job, image build, stack deployment and verification |
| Why | Detect failures before promoting a release |
| How | Test, build a versioned image, deploy and verify through the proxy |
| How much | Bound verification time and serialize releases to one environment |

**Choice** — Stop promotion if the user-facing check fails.

**Trade-off** — A successful deploy command is quick to check but does not prove correctness.

**Rule and best practice** — Record the artifact and actual version and inspect state before retrying.

Continue with [Rollout rehearsal](06-rollout-rehearsal.md) and the [week 07 practice](practice-work/README.md).

A deployment pipeline builds a versioned artifact, tests it, and promotes the same artifact into the target environment. The pipeline should retain the artifact reference and the previous deployed version for recovery.

## Stages

1. Install dependencies using the lockfile and run the repository's test and build commands.
2. Build the image once and record its immutable reference.
3. Publish the image to the chosen registry.
4. Deploy the recorded version with the selected rollout policy.
5. Check task readiness, representative requests, latency, errors and queue age.
6. Pause or roll back when agreed thresholds are exceeded.

## Failure scenarios

A build failure leaves the running version unchanged. A deployment failure may leave mixed versions, so inspect actual task state before retrying. A successful deployment command can return before application behavior is verified. A failed verification should stop further promotion.

## Operational checklist

- Confirm the deployed version and expected replica count.
- Exercise a representative read and write using a test account or fixture.
- Compare latency and error rates with the pre-release baseline.
- Confirm workers drain or finish in-flight work during replacement.
- Verify rollback using the retained previous artifact in a non-production environment.

## Review exercise

Describe how to recover if the pipeline loses its connection after submitting a deployment. Inspect the actual deployed state before repeating the action. Record the outcome and any manual recovery steps.

## Verification gates

Record the exact artifact and configuration deployed. Compare expected and actual versions, replica readiness, user-facing error rates and latency. A pipeline that loses contact with the manager must inspect the current state before retrying.

A failed behavioral check can require a human decision when data changes make rollback unsafe. Define the decision owner and retain the previous artifact and configuration.

**Worked answer** — A deployment command succeeds but a new route fails. Stop promotion, inspect task and request evidence, and decide whether rollback is compatible with the current data state. Verify recovery through the same user-facing path.

## Depth review and nearby concepts

### Explain and compare

A release pipeline builds, tests and promotes an identifiable artifact. Each stage provides a different kind of evidence. A source test is fast. A built-artifact test can reveal missing files or runtime differences.

### Predict a failure

Tests pass on source but the image omits compiled output. Deployment starts and then exits.

### Implement and verify

Run the application from the built image and check a representative response. Record the artifact reference and revision.

### Defend the decision

Explain which gate detects a packaging failure and which checks still require a live environment.

Read the related [rollout rehearsal](06-rollout-rehearsal.md) to connect the boundary to the next design choice.

## Public references

- [Docker Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/) covers separating build output from the runtime image.
- [Docker Rolling Updates](https://docs.docker.com/engine/swarm/swarm-tutorial/rolling-update/) covers service update controls and rollout behavior.
