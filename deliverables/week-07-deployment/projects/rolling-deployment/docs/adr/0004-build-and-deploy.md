# 0004 — Build locally and dispatch deployment explicitly

## Status

Accepted for the single-node exercise.

## Context

The example needs repeatable tests, image building and deployment. A disposable local manager can run a locally built image. The workflow also needs a defined environment that actually hosts the Swarm.

## Decision

Run tests on relevant changes. A manual workflow dispatch runs tests by default. When the deploy input is enabled, the workflow runs the deployment script on a dedicated self-hosted Linux runner with access to the single-node manager. The script tests, builds a versioned image, deploys the stack and checks the version through the proxy.

## Alternatives

Deploying on every push is convenient but can change the environment before a deliberate release decision. A registry-backed multi-node pipeline distributes artifacts to multiple hosts and adds artifact publishing and retrieval steps. A hosted test runner alone cannot deploy to an unrelated local engine.

## Why this choice

The explicit dispatch keeps the exercise's deployment timing deliberate. A local image avoids requiring a registry for the one-node lab. The workflow serializes runs for the same example.

## Consequences and review

The local image must exist on the manager that schedules the task. The script rejects multiple nodes. A tag is mutable, so a production pipeline should promote a recorded immutable artifact and retain the previous specification. A successful script does not prove all user journeys. The hosted workflow requires a configured runner and remains unverified until executed there.
