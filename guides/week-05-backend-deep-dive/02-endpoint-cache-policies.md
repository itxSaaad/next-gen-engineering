# Endpoint cache policies

## Start with freshness

A report summary changes occasionally. An export status changes while a worker runs. Caching both for the same duration can make the status panel appear stuck even though the job completed.

The database owns current state. A cache stores a disposable projection that can be rebuilt. Choose a freshness contract for each endpoint before choosing a TTL.

## Example policies

These values are teaching assumptions. Confirm acceptable staleness and measure hit rate before adopting them.

| Endpoint | Policy | Reason |
| --- | --- | --- |
| GET /reports | Cache bounded pages for 15 seconds | Browsing can tolerate a short delay |
| GET /reports/{id} | Cache summary for 30 seconds | Repeated detail reads can reuse a projection |
| GET /reports/{id}/statistics | Cache each time range for 60 seconds | Aggregation is expensive and the view can lag |
| GET /exports/{id} | Read current state from the database | Progress should reflect the current job |
| POST /exports | Store the operation outcome durably | A retry must recover the same job |
| GET /export-formats | Cache reference data for 300 seconds | Changes are infrequent |

For a list, include workspace, normalized filters, cursor and page size in the cache key. Different requests must not accidentally share a projection. Bound the page size before querying or caching.

## Follow a cache miss

1. The API checks the key.
2. On a miss, it reads the database using the same filters and ordering.
3. It stores the projection with an expiry and returns the result.
4. A writer commits the database change, then invalidates affected entries.

There is a race. A reader can fetch revision 4, a writer can commit revision 5 and invalidate the key, and the reader can then cache revision 4. The stale value survives until expiry. A short TTL bounds this example's staleness. A stronger contract may need a generation tied to the committed data or a direct authoritative read.

## Handle pressure and failure

A popular key can expire while hundreds of requests arrive. Coalesce concurrent loads for that key and bound database fallback. Add expiry jitter across keys to avoid synchronized expiration. Coalescing in one process still allows one load per replica unless coordination is shared.

If Redis is unavailable, the database can serve bounded reads while capacity permits. Shed expensive work when the pool is saturated. Track hit rate, evictions, fallback volume, pool wait and errors. Do not let a cache outage become a database outage.

## Choose the policy

A longer TTL reduces repeated reads but increases the stale window. Invalidating every list variant after a write can be expensive. A collection generation can invalidate variants logically, with a burst of cold reads afterward. Use direct reads when the business requires current state.

## Decision in context

| Question | Answer |
| --- | --- |
| What | Cache read projections with endpoint-specific freshness |
| Who | API and product owners agree on acceptable staleness |
| When | Repeated reads justify the added cache behavior |
| Where | API read path, Redis and authoritative database |
| Why | Reduce repeated query work |
| How | Read on miss, expire entries and invalidate after commit |
| How much | Start with the example TTLs, then measure and revise |

## Practice

Run the [week 05 lab](practice-work/README.md). The local cache demonstrates expiry and invalidation. It does not establish distributed atomicity. Explain the stale-reader timeline and compare it with the [request-budget guide](03-distributed-request-budgets.md), where shared state serves a different purpose.

## Depth review and nearby concepts

### Explain and compare

A cache stores a disposable projection with a freshness policy. The database owns authoritative state. Long TTLs improve hit rate but permit stale reads. Invalidation improves freshness but races with concurrent fills.

### Predict a failure

A reader fetches revision 4, a writer commits 5 and invalidates, then the reader caches 4.

### Implement and verify

Reproduce the interleaving with a controlled clock. Compare expiry with a revision-aware cache strategy or direct read.

### Defend the decision

Explain the acceptable stale window and what happens during cache outage.

Read the related [request and event flows](01-request-and-event-flows.md) to connect the boundary to the next design choice.

## Public references

- [Cache-Aside Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) covers cache misses, invalidation and stale data.
- [HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html) covers the rules governing HTTP cache reuse.
