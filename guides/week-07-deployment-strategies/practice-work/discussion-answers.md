# Worked discussion

## Week 07 — Decide whether to roll back

**Exercise** — A rolling release passes process health checks but increases errors on a report route.

**Worked answer** — Pause promotion, compare route behavior with the baseline and inspect the deployed versions. If the previous version remains compatible with current data, restore it and verify the same user journey. Retain the evidence and document the cause before attempting another release.
