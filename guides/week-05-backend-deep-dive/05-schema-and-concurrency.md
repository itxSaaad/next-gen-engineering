# Worked schema and concurrency decisions

## Decision brief

| Question | Application |
| --- | --- |
| What | Schema constraints and job claims |
| Who | Database and worker engineers |
| When | When concurrent workers claim the same job |
| Where | Job table, outbox and transaction |
| Why | Allow only one valid state transition at a time |
| How | Use a conditional version update and unique operation IDs |
| How much | Test simultaneous claims and a claim expiring mid-job |

**Choice** — Use a lease plus a version check for completion.

**Trade-off** — A lease alone allows a delayed former owner to overwrite newer work.

**Rule and best practice** — Check affected rows and reconcile abandoned outputs.

Continue with [Backend failure review lab](06-failure-review-lab.md) and the [week 05 practice](practice-work/README.md).

## Data model

A workspace contains many reports. A report can have many export jobs. Each job has a state, an operation ID, a revision, and an optional result location. A job and its outbox entry are created together.

```mermaid
erDiagram
  WORKSPACE ||--o{ REPORT : contains
  REPORT ||--o{ EXPORT_JOB : produces
  EXPORT_JOB ||--o{ OUTBOX_EVENT : records
```

A unique constraint on workspace ID and operation ID prevents duplicate job creation for the same operation. Store a request fingerprint with the operation so reuse with different content can be rejected. Define foreign keys and permitted states in the database where practical.

## Query example

```sql
CREATE INDEX reports_workspace_created_id
ON reports (workspace_id, created_at DESC, id DESC);
```

This index matches a workspace-filtered list ordered by creation time and ID. Check the actual plan with realistic workspace sizes. Each additional index increases the cost of writes.

## Concurrent state change

```sql
UPDATE export_jobs
SET state = 'running', revision = revision + 1
WHERE id = $1 AND state = 'pending' AND revision = $2
RETURNING revision;
```

Only a worker that updates the expected revision can claim the job. An empty result means another actor changed it or the job no longer exists. A production claim also needs an expiry and a way to reject writes from an expired owner.

## Failure exercise

Two workers receive the same message. One claims the job, then stops before completing it. Describe how the claim expires, how a later worker resumes, and how a delayed first worker is prevented from overwriting the result. Explain which effects can be repeated safely.

## Transaction walkthrough

Insert the export job and outbox event in one transaction. A unique workspace and operation ID pair handles concurrent creation attempts. On conflict, compare the stored request fingerprint and return the prior result only when the operation matches.

A worker claims a pending job with a conditional update. A later completion checks the claim version and lease. If the lease expired, the old worker cannot replace a newer result. Define how abandoned outputs are reconciled.

**Worked answer** — Two simultaneous requests with the same operation ID can both reach the database. The unique constraint determines the winner. The losing transaction reads the committed result and returns it after checking the input.

## Depth review and nearby concepts

### Explain and compare

A schema defines durable state and constraints. Transactions protect transitions across related rows. A unique constraint prevents duplicate keys. A conditional state transition also protects a worker claim.

### Predict a failure

Two workers both read queued and both generate an export before either writes running.

### Implement and verify

Use an atomic conditional update to claim one job, then test two claimants. Define an expiry and recovery path.

### Defend the decision

Explain why a unique job ID alone cannot prevent duplicate external work.

Read the related [design review](04-design-review.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) covers visibility and retry requirements at each isolation level.
- [PostgreSQL Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) covers database-enforced integrity rules.
