# Reviewing a database connection architecture

## Start with the request path

An API process usually owns a small client pool. A database proxy can accept those clients and reuse a smaller set of database connections. The database still has finite capacity. A queue worker is another database consumer even when it runs outside the request path.

~~~text
Client -> load balancer -> API replicas -> client pools
                                         -> pooler A/B -> primary database
Queue -> worker replicas -> client pools -^
Primary -> replication -> read replica
~~~

Every arrow needs an owner, protocol, timeout and failure behavior. The diagram omits the cache and event relay for clarity. A cache can answer some reads, while a relay publishes committed outbox records to a queue. Neither makes the primary database optional for a write.

## Work the budget

Assume a primary with 100 connection slots, 6 reserved for operational needs and two poolers each configured for at most 24 server connections to this database and user. That gives 48 pooled server connections and 54 including the reserve. Verify the actual pooler configuration and all other consumers before treating 54 as a ceiling.

Four API replicas with 10 client connections each can open 40 client connections. Eight can open 80. Four workers with 4 each can add 16. Client connections to a transaction pooler are distinct from server connections to PostgreSQL. An 80-client burst cannot run 80 database transactions simultaneously through a 48-server limit. Excess work waits or times out.

Without the poolers, 80 API connections plus 16 worker connections and 6 reserved slots total 102. A rolling update can temporarily add still more processes. Count every database/user pool, relay, migration and monitoring connection. A pooler setting may apply per database and user, so multiplying pools changes the bound.

## Choose the mode

Transaction pooling returns a server connection after a transaction. Session pooling keeps it assigned for the session. Some session-level features require a stable connection or special support. Check the pooler feature matrix and driver behavior with the exact versions in use. Long transactions reduce multiplexing benefits. Managed proxies have their own behavior and limits.

| Observation | Investigate | Possible response |
| --- | --- | --- |
| High pool wait, low database CPU | Long transactions or connection pinning | Shorten transactions and inspect wait events |
| High CPU and query latency | Expensive queries or excess concurrency | Inspect plans and reduce competing work |
| One pooler unavailable | Remaining capacity and client reconnect behavior | Test failover and bounded retries |
| Replica returns old data | Replication lag and read routing | Route read-after-write requests to the primary |

## Failure exercise

Assume one pooler is lost during a deployment. Calculate the remaining server capacity and identify where requests wait. A second pooler alone does not establish failover. Verify routing, recovery, and overload behavior in a controlled environment. Measure throughput and latency at the target concurrency, including deployment overlap.

## Decision in context

| Question | Application |
| --- | --- |
| What | Budget database connections |
| Who | API, worker and database owners |
| When | Before scaling or rolling out |
| Where | Client pools, poolers and database |
| Why | Avoid connection exhaustion |
| How | Sum peak consumers and check pooler limits |
| How much | Illustrative 48 pooled server connections plus other consumers |

## Depth review and nearby concepts

### Explain and compare

A connection diagram needs distinct client, pooler and database limits. Each edge has a failure mode. A managed proxy reduces some operational work. A self-operated pooler gives the team direct control and ownership.

### Predict a failure

One of two poolers fails. The surviving pool has only 24 server slots for all reconnecting clients.

### Implement and verify

Draw the degraded path and calculate capacity. Simulate a bounded wait and verify requests fail predictably under excess load.

### Defend the decision

Explain why two poolers do not by themselves prove routing or failover.

Read the related [connection pooling](04-connection-pooling.md) to connect the boundary to the next design choice.

## Public references

- [PostgreSQL connection settings](https://www.postgresql.org/docs/current/runtime-config-connection.html) describes connection limits and reserved slots.
- [PgBouncer feature matrix](https://www.pgbouncer.org/features.html) compares pooling modes and supported features.
- [Amazon RDS Proxy](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html) describes the managed proxy alternative.
- [Connection pooling](04-connection-pooling.md) covers the basic per-process budget.

