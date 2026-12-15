# Rolling deployment architecture rationale

## Decision context

The example serves a read-only report list through a browser and API. It needs a stable address while application tasks are replaced. The exercise targets a disposable single-node Swarm, three application replicas and one proxy. It does not establish production high availability.

The chosen design favors a small, observable rollout with limited duplicate capacity. Its suitability depends on old and new versions being compatible during overlap. A stateful application needs a separate migration and data recovery plan.

## 5W2H

| Question | Answer for this exercise |
| --- | --- |
| What | Replace the report API while keeping the proxy entry point available. |
| Who | The release owner triggers deployment and checks behavior. The platform owner maintains the manager and capacity. |
| When | After tests pass and the new version is compatible with the running version. |
| Where | One disposable Swarm node runs three app tasks and one proxy task. |
| Why | A gradual replacement limits the number of tasks changed at once. |
| How | Start one replacement, monitor it, and proceed according to the stack policy. Check the version through Nginx. |
| How much | Three steady app tasks require room for a fourth during start-first replacement. The stack sets parallelism to 1, delay to 5 seconds and monitor to 20 seconds. These are lab settings. |

## Decision comparison

| Criterion | Rolling | Blue-green | Stop then start |
| --- | --- | --- | --- |
| Temporary app capacity | Roughly 4 tasks for this policy | Roughly 6 tasks for two complete versions | Roughly 3 tasks, with an availability gap during replacement |
| Version behavior | Mixed versions during transition | Separate environments with a traffic switch | One version at a time after interruption |
| Recovery | Restore the previous service specification and verify requests | Switch traffic back while the previous environment remains available | Restart the previous version |
| Fit here | Compatible stateless versions and limited capacity | Useful when explicit pre-switch validation justifies duplicate capacity | Suitable only when interruption is acceptable |

Rolling is the preferred option for these assumptions. If versions cannot coexist, or a separately validated environment and rapid switch are required, revisit blue-green. Neither strategy reverses data changes.

## Failure and verification

| Failure | Expected behavior | Evidence and next action |
| --- | --- | --- |
| Replacement fails during the monitor window | Swarm applies the configured rollback action | Inspect update state and task history, then verify the previous version through the proxy. |
| New task passes health checks but returns wrong data | Task monitoring may not detect the regression | Stop promotion, compare representative requests and restore the compatible previous version if needed. |
| Proxy or node fails | The single-node example may become unavailable | Inspect service and node state. Production needs placement and availability planning across failure domains. |
| Deployment command loses its connection | The outcome is uncertain | Inspect actual service state and version before retrying. |
| Old code cannot read newly written data | Image rollback can fail | Stop the release and follow the data recovery plan. Use compatible schema changes before attempting rollback. |

## Release checklist

1. Run the application tests and retain the intended version.
2. Confirm capacity for the extra task and compatibility of the two versions.
3. Deploy and inspect task history and update status.
4. Verify a representative report request through the proxy and compare latency and errors with the baseline.
5. If verification fails, determine whether rollback is compatible with current data. Verify the same user journey after recovery.

## Decision records

1. [0001 — Rolling versus blue-green](adr/0001-rolling-versus-blue-green.md)
2. [0002 — Service discovery and proxy](adr/0002-proxy-and-discovery.md)
3. [0003 — Readiness and update policy](adr/0003-readiness-and-updates.md)
4. [0004 — Build and deployment boundary](adr/0004-build-and-deploy.md)

## Evidence and limitations

The local exercise verified application tests, stack configuration, an initial deployment, a second release, a response through Nginx and a manual rollback. It used one Docker engine. It did not verify node failure, production traffic, automatic rollback from a deliberately failing task or the hosted workflow.

## Review trigger

Revisit the decisions when the service gains persistent writes, long-lived connections, multiple nodes, strict version isolation or a required traffic-switch time. Measure the actual rollout and recovery objectives before choosing a production topology.
