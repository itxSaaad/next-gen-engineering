# Week 07 — Rolling release rehearsal

## Goal

Observe a version change and rollback through the same proxy that serves the browser. Distinguish task convergence from correct application behavior.

## Read first

Read [Rolling updates and rollback](../03-rolling-updates.md), [Release strategies](../04-release-strategies.md) and the project's [architecture rationale](../../../deliverables/week-07-deployment/projects/rolling-deployment/docs/architecture-rationale.md).

## Prepare

Use a disposable single-node Docker Swarm manager with Node, npm and a POSIX shell. Swarm initialization changes the Docker engine's mode. Check the [project README](../../../deliverables/week-07-deployment/projects/rolling-deployment/README.md) before initializing an engine. Do not run the lab on a shared cluster.

From the [project directory](../../../deliverables/week-07-deployment/projects/rolling-deployment/README.md), run the tests and inspect the stack policy.

```sh
npm test
sh scripts/deploy.sh v1
docker service ps rolling-report_app
```

Open `http://localhost:8080/api/meta` and record the version. The script checks one response through the proxy after the service converges.

## Observe the replacement

```sh
sh scripts/deploy.sh v2
docker service inspect rolling-report_app --format '{{json .UpdateStatus}}'
docker service ps rolling-report_app
```

During the update, a second terminal can request the metadata endpoint repeatedly. Mixed versions may appear. After convergence, check the report list and filtering in the browser. The desired count is three app tasks, and start-first needs room for one extra task during replacement.

A single metadata response does not prove every task is healthy. Compare task history, update state and representative application responses.

## Rehearse rollback

```sh
docker service rollback rolling-report_app
docker service ps rolling-report_app
```

Wait for the service to converge. Verify that the proxy serves the previous version and the report page still works. A later stack deployment can reapply the version in its configuration, so keep the intended release record aligned with the rollback.

## Explain the choice

Rolling uses roughly four app tasks at peak for this policy. A full blue-green pair would use roughly six. The rolling choice depends on compatible versions and spare capacity. A task can pass health checks while returning incorrect results, so application verification remains necessary.

Record the evidence that would justify blue-green here. Consider a requirement for a separately validated version and a rapid traffic switch. Review the [rolling versus blue-green decision](../../../deliverables/week-07-deployment/projects/rolling-deployment/docs/adr/0001-rolling-versus-blue-green.md).

## Clean up

After confirming the stack belongs to this exercise, follow the project README's cleanup instructions. A single-node rehearsal cannot demonstrate recovery from node loss.
