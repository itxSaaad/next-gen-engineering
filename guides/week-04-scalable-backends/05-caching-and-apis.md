# Caching and API scalability

## Decision brief

| Question | Application |
| --- | --- |
| What | Cache-aside and bounded API reads |
| Who | API and product engineers |
| When | When repeat reads dominate and bounded staleness is acceptable |
| Where | Redis, database and paginated endpoints |
| Why | Reduce repeated reads while preserving authoritative writes |
| How | Read through a cache miss and invalidate after commit |
| How much | Choose TTL from the accepted freshness window and measured hit rate |

**Choice** — Cache report summaries while reading live job state directly.

**Trade-off** — Caching live state lowers reads but can show stale progress.

**Rule and best practice** — Include filters and cursor in keys and bound fallback concurrency.

Continue with [Reliability and load testing](06-reliability-and-load-testing.md) and the [week 04 practice](practice-work/README.md).

Cache-aside reads check a cache, fetch from the database on a miss, and populate an entry with a time to live. The database remains authoritative. A write commits first and then invalidates affected entries. A failed invalidation can leave stale data until expiry, so choose a bounded freshness window.

## Pagination and filtering

Use deterministic ordering with a unique tie-breaker. Cursor pagination avoids scanning an ever-growing offset for deep pages. Bind the cursor to the selected filters and return only fields needed by the screen. Limit page size and filter complexity.

## Example

A report summary changes infrequently and can tolerate 30 seconds of staleness. Cache it under workspace and report identifiers. A write invalidates the summary. A live job status may need a shorter lifetime or a direct database read.

## Fair use and capacity

A per-client request budget can prevent one workload from consuming all capacity. Fixed windows are simple but allow bursts at boundaries. Sliding windows smooth that boundary at greater bookkeeping cost. Token buckets permit a bounded burst and refill at a steady rate. Coordinate the counters across replicas when the budget is global.

## Failure behavior

A cold cache can create a surge of database reads. Coalesce identical in-flight reads, add expiry jitter, and bound fallback concurrency. When the cache is unavailable, preserve correctness through the database where capacity permits and shed excess work.

## Freshness and pagination edge cases

A cache key must represent the full read context, including workspace, filters and page cursor. Normalize equivalent filters to avoid unnecessary entries. A cache hit can still be stale after a write if invalidation failed.

Cursor pagination needs a deterministic order and a unique tie-breaker. Concurrent inserts may appear before the current cursor, while edits to sort fields can move rows between pages. For an exact export, use a snapshot or a fixed cutoff with an appropriate consistency contract.

**Worked answer** — A live status panel requires current job state. Read that state from authoritative storage, while caching a historical report summary for a bounded time.

## Depth review and nearby concepts

### Explain and compare

Pagination bounds response work. A cache reuses a read projection under an explicit freshness contract. Offset pagination supports page numbers. Keyset pagination avoids large offsets but requires a stable ordering and cursor.

### Predict a failure

Two items share a timestamp and a new row arrives between pages. A timestamp-only cursor can skip an item.

### Implement and verify

Use a composite timestamp and ID cursor, then insert a row between page requests. Document the snapshot guarantees you actually provide.

### Defend the decision

Compare live browsing with a consistent export and defend different pagination choices.

Read the related [database design](02-database-design.md) to connect the boundary to the next design choice.

## Public references

- [Cache-Aside Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) covers cache misses, invalidation and stale data.
- [HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html) covers the rules governing HTTP cache reuse.
