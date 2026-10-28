# Worked discussion

## Week 03 — Explain a slow page

**Exercise** — The browser takes 2.4 seconds to load a page. API work takes 1.8 seconds, including 1.4 seconds of pool wait.

**Worked answer** — Investigate connection occupancy and transaction duration. Compare pool wait by route and inspect long transactions. Reducing database hold time can improve throughput. Repeat the workload and compare p95 and p99 along with completed requests.
