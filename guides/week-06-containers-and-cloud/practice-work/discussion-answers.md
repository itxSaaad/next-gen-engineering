# Worked discussion

## Week 06 — Diagnose missing local data

**Exercise** — A recreated database container starts with an empty dataset.

**Worked answer** — Confirm the actual volume and mount target before changing the configuration. A new volume name or directory can make existing data appear absent. Preserve the original volume and verify the recovery plan with a backup in a disposable environment.
