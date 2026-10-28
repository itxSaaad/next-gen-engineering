# Backpressure and admission control

## Decision in context

| Question | Application |
| --- | --- |
| What | Bound work entering a saturated system |
| Who | API and worker operators |
| When | When arrivals exceed sustained capacity |
| Where | Request admission and queue boundaries |
| Why | Prevent unbounded waiting and recovery delays |
| How | Measure capacity, bound queues and reject excess work |
| How much | Track offered, accepted and completed rates |

## Separate buffering from capacity

A queue absorbs a burst only while it has space and the backlog can later drain. Backpressure communicates that a consumer cannot keep up. Admission control decides whether to accept more work. A retry can add load, so give it a budget and delay.

## Worked burst

Assume 120 jobs arrive per second and workers complete 100. After 60 seconds, 1,200 jobs are waiting if none are dropped. If arrivals fall to 80 per second, the net drain rate is 20 per second and the backlog takes about 60 seconds to clear. This assumes constant rates and no retries.

## Choose the boundary

For an interactive request, reject excess work with a controlled temporary response when the deadline cannot be met. For a durable export, accept only after durable recording and expose status. Bound queue length or age, monitor completion and retry rates, and reserve capacity for recovery.

## Exercise and expected result

Simulate the burst and drain with a finite queue of 1,000. At least 200 jobs cannot enter during the burst under these assumptions. Compare immediate rejection with delayed retry and explain why synchronized retries can recreate the overload.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [Queue-based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)
- [Handling overload](https://sre.google/sre-book/handling-overload/)

