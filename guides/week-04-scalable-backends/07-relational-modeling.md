# Relational modeling and query design

## Decision brief

| Question | Application |
| --- | --- |
| What | Normalized relational modeling |
| Who | Data and domain engineers |
| When | When defining entities or changing retention |
| Where | PostgreSQL tables and foreign keys |
| Why | Keep facts with their owners and prevent inconsistent copies |
| How | Model relationships and explicitly choose deletion behavior |
| How much | Validate representative cardinalities and write cost for each index |

**Choice** — Normalize current facts and retain snapshots for historical facts.

**Trade-off** — Denormalized summaries speed reads but require reconciliation.

**Rule and best practice** — Use constraints for invariants and document intentional duplication.

Continue with [Architecture and request flow](01-system-design.md) and the [week 04 practice](practice-work/README.md).

## Beginner — model relationships

A workspace has many reports and each report has many export jobs. Give each entity a primary key and represent relationships with foreign keys. Store the report title once rather than copying it into every job. This reduces update anomalies.

Normalization separates facts according to their dependencies. A job's state belongs to the job. A report's title belongs to the report. A historical snapshot may intentionally copy a title when the business needs the title as it was at export time.

## Practicing engineer — enforce invariants

Use non-null constraints for required fields and a unique constraint for an operation ID within its workspace. Define deletion behavior explicitly. Deleting a report with active exports may need to be rejected until work completes, or the jobs may need a retained snapshot.

A list query filters by workspace and sorts by creation time and ID. A matching composite index can reduce scanning. Compare query plans using realistic cardinality and distribution. Extra indexes increase write and storage costs.

## Architect — scale deliberately

Read replicas can reduce primary read load when stale reads are acceptable. Replication lag makes immediate read-after-write behavior important. Route critical confirmation reads to the authoritative store or provide an explicit consistency contract.

Denormalized summaries can speed aggregation but require a reliable update process and reconciliation. Start with measured slow queries and consider materialized views or summaries when query cost warrants them.

## Worked review

A report list joins all jobs and returns duplicate reports. Page report IDs first, then fetch a bounded set of related jobs. Verify stable page size and query count on reports with zero, one and many jobs.

## Depth review and nearby concepts

### Explain and compare

A relational model expresses entities, relationships and invariants through keys and constraints. A normalized model limits update anomalies. A derived projection can speed a read at the cost of synchronization.

### Predict a failure

A report stores a customer name in three places and only one copy is updated.

### Implement and verify

Model customer and report separately, then compare a join with a maintained projection for the read path.

### Defend the decision

Defend which values are historical snapshots and which must reflect current data.

Read the related [database design](02-database-design.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) covers database-enforced integrity rules.
- [PostgreSQL Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) covers index column ordering and query applicability.
