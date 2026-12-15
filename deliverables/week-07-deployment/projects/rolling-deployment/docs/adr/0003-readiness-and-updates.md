# 0003 — Observe readiness and limit replacement parallelism

## Status

Accepted for the example.

## Context

A task can start while its application is still initializing. A process can also remain alive while returning incorrect results. A release needs both task-level and user-facing evidence.

## Decision

The image supplies a readiness health check. The stack replaces one task at a time, waits between replacements and requests rollback on a monitored task failure. The deployment script also checks the version through the proxy.

## Why this choice

One-at-a-time replacement keeps other tasks available during a compatible update and makes the transition easier to observe. A shorter monitor reduces release time but can miss delayed failures. The example values are teaching defaults that need measurement.

## Alternatives

Replacing every task together is faster but increases the impact of a bad build. A longer canary period can expose behavioral regressions earlier, with added routing and measurement work.

## Failure and recovery

The health endpoint in this example establishes that the process can serve its local route. Real readiness may need bounded dependency checks. A passing version check samples one request and cannot prove every task or route is healthy.

## Review trigger

Measure startup, error rate and tail latency across the entire rollout. Test a failing task and a wrong-result route separately. Increase the monitoring period or introduce a promotion gate if faults appear later.
