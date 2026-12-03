# Multi-platform container images

## Decision in context

| Question | Application |
| --- | --- |
| What | Build images for multiple CPU architectures |
| Who | Build and platform owners |
| When | When development and deployment architectures differ |
| Where | Image manifests, builders and registries |
| Why | Run the intended artifact on each target platform |
| How | Build and verify platform-specific variants |
| How much | Measure build duration and runtime behavior per platform |

## Distinguish image and platform

A container image includes an operating system and architecture target. A multi-platform image reference can point to a manifest index containing variants. The runtime selects a compatible variant. A locally built image may only target the builder's architecture.

## Worked release

Developers use ARM64 laptops while the deployment fleet uses AMD64. Build for both target platforms and publish the variants under one index. Verify the selected variant on each target. Native modules compiled for ARM64 cannot simply be copied into an AMD64 runtime stage.

## Choose a build strategy

Native builders provide representative build performance but require more infrastructure. Emulation can make cross-platform builds accessible while slowing compilation. Cross-compilation depends on the toolchain and target libraries. Pin the release reference and record the platform variants tested.

## Exercise and expected result

Inspect an image manifest and identify each platform. Build a disposable example for the deployment target and run it on a matching host. A successful build alone does not prove a native dependency works at runtime.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [Docker multi-platform builds](https://docs.docker.com/build/building/multi-platform/)
- [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/)

