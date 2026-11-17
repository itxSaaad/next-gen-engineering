# Worked discussion

## Week 05 — Recover a cache miss storm

**Exercise** — A popular cached report expires while 500 readers request it.

**Worked answer** — Coalesce concurrent reads for the same key and bound database fallback. Add expiry jitter across keys. If the cache is unavailable, apply a bounded fallback and monitor pool wait. Test a cold cache and verify that writes remain correct.
