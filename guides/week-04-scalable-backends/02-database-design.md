# Relational design and SQL performance

## Start with the access pattern

A report list shows the newest reports for one workspace. The page needs an ID, title and creation time. An export job references a report and has its own state. Keeping the report title on the report row avoids updating every job when the title changes.

A primary key identifies a row. A foreign key prevents an export from referring to a missing report. A unique constraint can enforce one operation ID per workspace. A non-null constraint makes required fields explicit. Decide deletion behavior before adding a foreign key, since deleting a report with active jobs can have consequences.

## Query and index

For a subsequent page, use the last row's creation time and ID as the cursor.

```sql
SELECT id, created_at, title
FROM reports
WHERE workspace_id = $1
  AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT $4;
```

This assumes creation time and ID are non-null and the sort fields do not change. For the first page, omit the cursor predicate. Bound the limit in the API and keep the same filters across pages. The ID breaks ties when two reports share a timestamp.

An index matching the filter and order can reduce the work needed to find a page.

```sql
CREATE INDEX reports_workspace_created_id
ON reports (workspace_id, created_at DESC, id DESC);
```

The index costs storage and write work. It is useful for this access pattern, while a query that filters only by another column may need a different plan. Measure before adding indexes for every possible filter.

## Follow a query plan

Run `EXPLAIN` for the query with representative parameter values. It shows the planner's estimates and selected operations. On an appropriate test database, `EXPLAIN (ANALYZE, BUFFERS)` executes the query and reports actual work. Analyze executes writes too, so use a disposable environment for experiments.

Read the plan from the data access nodes upward.

1. Check how many rows each scan expects and actually returns.
2. Look for repeated loops, large sorts and rows removed by filters.
3. Compare elapsed time and buffer activity with the application's request trace.
4. Test small and large workspaces. A sequential scan can be the right choice for a small table.

For example, a scan may inspect a large portion of the table to return 50 rows. A matching index may allow the database to stop after finding the page. Confirm the plan and measured latency on representative data. A plan observed on three rows in the lab does not establish production performance.

## Avoid N+1 queries

Suppose the page loads 50 reports, then the API loads each owner separately. The request can execute 51 queries. A join or one bounded batch lookup can reduce round trips. A one-to-many join can multiply parent rows and distort the page size, so page the report IDs first and load related rows afterward.

## Concurrent changes

New reports can appear ahead of a cursor while a user is paging. This is often acceptable for a browsing screen. An exact export needs a defined snapshot or cutoff and a consistency policy. Changing a sort field between requests can cause a row to move across the cursor.

## Decision and alternatives

Use keyset pagination for the example's ordered list. Offset pagination is simpler for small collections and direct page-number navigation, but deep offsets can require scanning and skipping many rows. If the product needs arbitrary page jumps, measure the cost and choose a supported navigation model.

The database remains authoritative. A cache can reduce repeated reads, while the index still matters for misses, invalidation and cold starts.

## Practice

Run the [PostgreSQL lab](practice-work/README.md). Explain the cursor result and the conditional update. Then describe which plan evidence would justify an index change on a larger dataset.

The [transaction guide](03-transactions.md) covers concurrent writes. The [pooling guide](04-connection-pooling.md) explains why query duration also affects connection capacity.

## Decision in context

| Question | Application |
| --- | --- |
| What | Model relational data and inspect queries |
| Who | Data and API owners |
| When | Before changing schemas or adding indexes |
| Where | Tables, constraints and query plans |
| Why | Preserve integrity and keep queries predictable |
| How | Model relationships, measure plans and test representative data |
| How much | Measure row estimates, execution time and write cost |

An index can speed reads while increasing storage and write work. Add one for measured query patterns and verify the resulting plan.

## Depth review and nearby concepts

### Explain and compare

A relational index can reduce work for selective queries, while each write maintains index entries. A full scan can be efficient for a large fraction of a table. An index is useful when it avoids enough work.

### Predict a failure

A filter returns 80% of rows. The planner chooses a sequential scan despite an index.

### Implement and verify

Compare EXPLAIN plans on representative data and inspect actual rows, buffers and timing in a disposable database.

### Defend the decision

Defend an index using the actual filter and sort. A partial index helps only when the query implies its predicate.

Read the related [relational modeling](07-relational-modeling.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) covers index column ordering and query applicability.
- [PostgreSQL Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) covers query plans and the meaning of measured execution.
