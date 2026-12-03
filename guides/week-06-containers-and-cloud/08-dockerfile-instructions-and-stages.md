# Dockerfile instructions and build stages

## Follow a build

The Docker client sends a build request to the builder. The builder reads the Dockerfile and the selected build context, then produces an image. An image contains filesystem layers and configuration. A running container adds a writable layer and runtime settings. A registry stores and distributes image artifacts.

| Instruction | Effect | Common mistake |
| --- | --- | --- |
| FROM | Selects a base image or starts a stage | Treating a moving tag as immutable |
| WORKDIR | Sets the working directory for later instructions | Assuming relative paths start at the host directory |
| COPY | Copies files from the context or another stage | Copying the entire context before dependency installation |
| ADD | Supports additional behavior such as extracting local archives | Using it when a plain copy is clearer |
| RUN | Executes a build-time command | Expecting it to run on every container start |
| CMD | Supplies the default command or arguments | Assuming it cannot be overridden |
| ENTRYPOINT | Defines the executable for the container | Using shell form without considering process signals |
| EXPOSE | Documents the intended container port | Expecting it to publish a host port |
| ARG | Supplies a build-time parameter | Expecting it to become a runtime variable automatically |
| ENV | Sets an environment value in the image and runtime | Baking environment-specific values into the artifact |

## Multi-stage example

For a fictional TypeScript service with a committed npm lockfile and a build script that emits dist, the build stage installs development dependencies and compiles the source. The runtime stage installs production dependencies and copies the output.

~~~dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/server.js"]
~~~

Use a .dockerignore to exclude local dependencies and generated output. This example assumes the runtime dependencies work on the selected base image and the application listens on the container interface. Verify both by running the built image. For a compiled native dependency, check the build and runtime platform compatibility.

## Cache and command behavior

Copy manifests before source files so a source-only edit can reuse the dependency layer. Changing a manifest invalidates the install step and subsequent dependent steps. Build caching is an optimization. A cached result does not prove the application works.

With an exec-form ENTRYPOINT and a CMD, the CMD supplies default arguments to the entrypoint. With only CMD, arguments after the image name in docker run replace the default command. Test the effective command with the actual image. A shell wrapper must forward shutdown signals appropriately.

## Review exercise

Predict which steps rerun after changing a source file, a lockfile and the base image. Compare build logs for each case. Then explain why a successful build can still fail at runtime when dist is missing or the listening address is wrong.

## Decision in context

| Question | Application |
| --- | --- |
| What | Build an application image |
| Who | Application and build owners |
| When | On source or dependency changes |
| Where | Builder, context and runtime stage |
| Why | Produce a repeatable runtime artifact |
| How | Separate build and runtime stages |
| How much | Measure cold and source-only build time |

## Depth review and nearby concepts

### Explain and compare

A Dockerfile describes build stages and runtime defaults. CMD and ENTRYPOINT combine according to their forms. COPY is explicit for ordinary files. ADD has additional behavior that can surprise readers.

### Predict a failure

A shell wrapper receives a stop request but does not forward it to the application, delaying shutdown.

### Implement and verify

Compare exec-form commands with a wrapper in a disposable image. Check the effective process and shutdown behavior.

### Defend the decision

Explain build-time ARG and runtime ENV using a value that must differ by environment.

Read the related [compose readiness and artifacts](10-compose-readiness-and-artifacts.md) to connect the boundary to the next design choice.

## Public references

- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) defines instruction behavior.
- [Multi-stage builds](https://docs.docker.com/build/building/multi-stage/) explains copying artifacts between stages.
- [Image build context](https://docs.docker.com/build/concepts/context/) explains which files the builder can access.

