# Dockerfiles and image builds

## Decision brief

| Question | Application |
| --- | --- |
| What | Dockerfile layers and builds |
| Who | Build and application engineers |
| When | When building a new application version |
| Where | Build context and image stages |
| Why | Reuse unchanged layers and make runtime contents predictable |
| How | Copy manifests before sources and use separate build stages when needed |
| How much | Compare cold and source-only rebuild times |

**Choice** — Use a lockfile and a small build context.

**Trade-off** — A single stage is simpler for a script while compiled apps benefit from staged builds.

**Rule and best practice** — Test the built image and record the artifact reference.

Continue with [Compose, storage and networking](03-compose-and-storage.md) and the [week 06 practice](practice-work/README.md).

A Dockerfile describes how to assemble an image. The build context is the set of files available to build instructions. Layer caching reuses unchanged steps, so instruction order affects rebuild time.

## Example

For a fictional Node.js service with a lockfile, a simple build can look like this.

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

This example assumes the service runs directly from JavaScript and has a package lock. Copying dependency manifests first allows the dependency layer to be reused when only application code changes. A compiled application can use a separate build stage and copy only the runtime output into the final image.

## Local workflow

```sh
docker build -t report-api:local .
docker run --rm -p 3000:3000 report-api:local
```

The application must listen on the container's network interface and port 3000. EXPOSE documents the intended port. The publish option maps a host port to the container port.

## Review

Keep build context small with a .dockerignore for dependency directories, generated files, and local environment files. Compare a cold build with a code-only rebuild. Explain which layers are invalidated when the lockfile changes.

## Build reproducibility

Pin dependency resolution with a lockfile and use a reviewed base image reference. For reproducible releases, record the resulting image digest. A moving tag can produce a different image on a later build.

A multi-stage build can compile assets in one stage and copy the output into the runtime stage. Check that runtime dependencies and generated files are present. Test the resulting image as well as the source tree.

**Worked answer** — If a source-only change reinstalls all dependencies, inspect COPY order and build context. Copy manifests before application sources so the dependency layer can be reused.

## Depth review and nearby concepts

### Explain and compare

An image build converts context and instructions into reusable layers and a final artifact. A single stage is simpler. Multiple stages can keep build tools out of the runtime image.

### Predict a failure

Copying all source before installing dependencies invalidates the install layer on every source edit.

### Implement and verify

Compare build logs after changing a source file and then a lockfile. Copy manifests before source and verify the runtime output.

### Defend the decision

Defend immutable artifact references while explaining why a cache hit does not prove correctness.

Read the related [dockerfile instructions and stages](08-dockerfile-instructions-and-stages.md) to connect the boundary to the next design choice.

## Public references

- [Dockerfile Reference](https://docs.docker.com/reference/dockerfile/) covers build instructions and runtime command behavior.
- [Docker Multi-stage Builds](https://docs.docker.com/build/building/multi-stage/) covers separating build output from the runtime image.
