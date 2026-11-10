# Week 04 — Relational design lab

## Goal

Connect a data model, a cursor query and a conditional update to their invariants. The [SQL lab](lab.sql) creates temporary PostgreSQL tables in one transaction and rolls it back.

## Read first

Read [Relational design and SQL performance](../02-database-design.md), [Transactions](../03-transactions.md) and [Connection pooling](../04-connection-pooling.md).

## Run

From this folder, use a disposable PostgreSQL database with your local connection settings.

```sh
psql -v ON_ERROR_STOP=1 -f lab.sql
```

The query returns reports 2 and 1 in that order. Both have the same timestamp, so the ID breaks the tie. The conditional capacity update succeeds once and then changes zero rows. The final `DO` block raises an error if those invariants fail.

## Read the plan

The lab prints an `EXPLAIN` plan. With three rows, PostgreSQL may choose a scan or an index path. Either can be reasonable. Identify the scan, filter and sort nodes. Explain why this tiny dataset cannot establish which plan is faster for a large workspace.

For a measured comparison, populate a representative test dataset, run the query with realistic workspace sizes and inspect `EXPLAIN (ANALYZE, BUFFERS)`. Compare actual rows, loops and elapsed time. Keep the workload and data distribution constant when testing an index change.

## Test the boundary

The lab checks two updates in one session. It does not prove behavior under concurrent transactions. To test the race, use a disposable shared test table and two sessions. Hold the first transaction open after its conditional update, issue the same update in the second session, then commit the first. Check that the second update changes zero rows under read committed isolation.

## Explain the decision

Why does the cursor include the ID? Why can a join to a one-to-many table distort the page size? How would adding API replicas affect the connection budget? Compare your answers with the [technical design](../../../deliverables/week-04-scalable-backends/technical-design.md).
