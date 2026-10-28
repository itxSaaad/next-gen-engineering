# Week 03 — Supporting study review

The available history did not establish a standalone assignment for this week. This review connects the distributed-processing guides to the later backend design.

## Worked design

A report request creates a durable job and outbox record. A relay publishes its ID. A worker claims the job, generates output and records completion. The browser polls the job state with a bounded interval.

## Decision

Use a queue when generation time varies beyond the request deadline. A synchronous call is simpler for consistently short work. Queue delivery can repeat, so the worker checks durable state before committing an effect.

## Evidence to collect

Measure acceptance latency, oldest pending age, completions per second and retry rate. At 55 arrivals and 40 completions per second, backlog grows by 15 per second. When arrivals fall to 25, 9,000 queued jobs take about 600 seconds to drain under constant rates.

## Practice

Complete [week 03 practice](README.md) and compare the results with the assumptions above.
