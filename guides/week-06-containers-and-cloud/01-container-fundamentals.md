# Container fundamentals

## Decision brief

| Question | Application |
| --- | --- |
| What | Images and container lifecycles |
| Who | Application and platform engineers |
| When | When packaging or replacing a process |
| Where | Image registry and container runtime |
| Why | Separate reproducible artifacts from mutable runtime state |
| How | Build an image and run isolated instances with external persistence |
| How much | Measure image size and startup time for the actual service |

**Choice** — Keep durable state outside the writable container layer.

**Trade-off** — Local files are convenient for temporary work but disappear with removal.

**Rule and best practice** — Distinguish running, ready, stopped and removed states.

Continue with [Dockerfiles and image builds](02-image-builds.md) and the [week 06 practice](practice-work/README.md).

An image is a packaged filesystem and runtime configuration. A container is a running instance of that image with a writable layer. Multiple containers can share the same image while having independent process state.

## Containers and virtual machines

A virtual machine runs a guest operating system on virtualized hardware. Containers share the host kernel and isolate processes through operating system facilities. This makes startup and packaging lightweight, while the host remains an important operational dependency.

## Lifecycle

A container can be created, started, stopped, and removed. Removing a container discards its writable layer. Persist important data in a volume or external service. A stopped container can retain its layer until removed, so distinguish stopping from deleting.

## Registry and distribution

A registry stores image manifests and layers. A tag is a human-readable reference that can move. A digest identifies specific content. Use an immutable build reference when the same artifact must run in multiple environments.

## Exercise

Explain why a container can start successfully and still fail to serve requests. Consider startup time, missing configuration, and an unavailable database. Identify what readiness should mean for the application.

## Lifecycle scenario

A container exits because its foreground process ends. Inspect the process output and exit status. A container that is running can still be unready while it connects to dependencies or loads data.

Image layers are shared where possible. Runtime writes go to a container-specific layer unless a volume is mounted. Replacing a replica should not discard required business state.

**Worked answer** — Two replicas writing to their own local files do not share those changes. Use an appropriate persistent service when the application requires shared state.

## Depth review and nearby concepts

### Explain and compare

A container runs a process with isolated resources while sharing the host kernel. An image is the input artifact. A VM runs a guest operating system. Containers usually start faster but depend on host kernel compatibility.

### Predict a failure

A container exits when its main process exits. A background child does not keep a finished entry process alive.

### Implement and verify

Run a short-lived command and a foreground server in disposable containers. Compare their states after completion.

### Defend the decision

Explain which files live in the image, writable layer and mounted storage.

Read the related [image builds](02-image-builds.md) to connect the boundary to the next design choice.

## Public references

- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/) covers build instructions and runtime command behavior.
- [Docker Networking](https://docs.docker.com/engine/network/) covers network drivers and container connectivity.
