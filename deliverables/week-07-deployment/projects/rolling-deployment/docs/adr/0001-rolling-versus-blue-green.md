# 0001 — Use rolling updates for the example

## Status

Accepted for the single-node learning environment.

## Context

The application has three interchangeable tasks, a read-only dataset and a stable proxy address. We want to replace a version without intentionally taking all tasks offline. A second full environment would consume additional capacity.

## Decision

Use Swarm rolling updates with parallelism one and start-first ordering. The stack in `stack.yml` controls the policy. Start the replacement before retiring the previous task, then observe the task during the monitoring window.

## Alternatives

| Option | Benefit | Cost |
| --- | --- | --- |
| Rolling | Small incremental overlap and built-in task replacement | Old and new versions coexist |
| Blue-green | Explicit traffic switch to a separately prepared version | Requires duplicate capacity and proxy switching |
| Stop then start | Minimal overlap and simple operation | Creates a service interruption |

## Why this choice

For compatible stateless versions, one additional task is a smaller capacity requirement than a second full stack. Gradual replacement limits the number of tasks changed at once. It does not guarantee that a bad response will be detected.

## Prevented problems

Start-first reduces the gap caused by stopping a task before its replacement starts. The monitor and rollback policy respond to task failures during the configured window. Application checks remain necessary for incorrect responses that pass process health checks.

## Consequences and review

Budget for four tasks during overlap. Keep APIs and data compatible across versions. Choose blue-green if a separately validated environment and fast traffic switch justify the extra capacity. Revisit if task overlap cannot fit or a release needs strict version isolation.
