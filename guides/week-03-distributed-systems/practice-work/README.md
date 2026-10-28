# Week 03 — Queue and latency measurements

## Read first

Read [distributed processing](../README.md). Explain arrival rate, completion rate, queue age and why p99 can rise while the median stays flat.

## Task

1. Model 55 arrivals and 40 completions per second for ten minutes.
2. Reduce arrivals to 25 per second and calculate the drain time.
3. Compare two latency samples with the same median and different tails.

## Worked example

Run `node --test solution.test.mjs`. The [solution](solution.mjs) uses a deterministic queue model and nearest-rank percentiles. It assumes uniform job cost and constant rates.

## Verify and explain

The backlog reaches 9,000 and drains in 600 seconds after the rate falls. Change the completion rate and predict the result before rerunning. Real queues also need age and job-cost measurements.
