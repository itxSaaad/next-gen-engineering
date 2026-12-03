# Cloud compute choices

## Decision brief

| Question | Application |
| --- | --- |
| What | Cloud compute selection |
| Who | Platform and product owners |
| When | When choosing a runtime for an API or worker |
| Where | EC2, ECS, EKS, Fargate or Lambda |
| Why | Match workload duration and resource needs to operating cost |
| How | Measure CPU, memory, startup and idle time |
| How much | Compare sustained and burst workloads at regional prices |

**Choice** — Prefer managed tasks when host control has no business value.

**Trade-off** — Host-managed instances provide more control and more operating work.

**Rule and best practice** — Verify current service limits and pricing before sizing.

Continue with [Container troubleshooting scenarios](05-container-scenarios.md) and the [week 06 practice](practice-work/README.md).

Cloud compute selection depends on workload duration, traffic variability, operational effort, and required control. In AWS, EC2 provides virtual machines, ECS orchestrates containers, EKS provides managed Kubernetes control planes, Fargate runs supported containers without managing worker hosts, and Lambda runs functions in response to events.

## Compare the options

| Option | Suitable example | Main consideration |
| --- | --- | --- |
| EC2 | Long-running service with host-level requirements | Manage instances and capacity |
| ECS on EC2 | Container services on a shared instance fleet | Manage fleet capacity alongside tasks |
| ECS on Fargate | Long-running container API and workers | Pay for task resources and manage task sizing |
| EKS | Teams already operating Kubernetes workloads | More orchestration flexibility and operational complexity |
| Lambda | Short event-driven processing | Duration, concurrency and startup behavior affect fit |

Fargate is a compute option for supported ECS and EKS workloads. It is not a replacement for the orchestration layer. Lambda has execution and concurrency limits that must be checked for the intended workload.

## EC2 families and sizing

General-purpose families such as M balance CPU and memory. T families provide burstable performance with CPU credits, which matters for sustained load. Compute-optimized C families suit CPU-heavy work. Memory-optimized R families suit large working sets. Storage-optimized I families target high local storage throughput. Compare current instance specifications and regional availability before choosing a size.

## Worked decision

An API with steady traffic and a variable export backlog can use a container service for the API and independently scaled workers. Measure CPU, memory, request latency and queue age. Compare the operational cost of a managed task model with a fleet that the team maintains.

## Exercise

Choose a model for a nightly batch job and a continuously running API. Explain startup delay, peak capacity, idle cost, and the failure recovery responsibilities for each.

## Worked sizing decision

A CPU-heavy worker and a memory-heavy export need different resource profiles. Measure CPU time, peak resident memory, job duration and concurrency. Compare instance families using the actual workload and regional pricing.

For a continuously running service, compare steady utilization with the cost of idle capacity. For a short burst, include startup delay and concurrency limits. A managed container platform still requires application health and capacity planning.

**Worked answer** — A burstable instance may perform well in a short benchmark and degrade under sustained CPU demand. Run a sustained test long enough to observe credit behavior.

## Depth review and nearby concepts

### Explain and compare

ECS and EKS orchestrate workloads. EC2 supplies instances, Fargate supplies managed container compute and Lambda executes functions. A managed task reduces host operations. An instance fleet gives more control and needs capacity management.

### Predict a failure

A burstable instance passes a short test but CPU credits change sustained behavior.

### Implement and verify

Measure CPU, memory, duration and concurrency for a sustained workload. Compare a task, a fleet and a function against those needs.

### Defend the decision

Defend a choice using operational ownership, startup, idle capacity and regional prices.

Read the related [orchestration and networking](07-orchestration-and-networking.md) to connect the boundary to the next design choice.

## Public references

- [Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html) covers container service orchestration.
- [Amazon EKS](https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html) covers managed Kubernetes orchestration.
- [AWS Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html) covers managed compute for supported container tasks.
- [EC2 Instance Types](https://docs.aws.amazon.com/ec2/latest/instancetypes/instance-types.html) covers instance families and resource characteristics.
- [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) covers event-driven function execution.
