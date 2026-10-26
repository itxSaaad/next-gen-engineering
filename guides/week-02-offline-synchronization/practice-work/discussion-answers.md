# Worked discussion

## Week 02 — Recover a lost acknowledgment

**Exercise** — A desktop client sends revision 8, the server commits it, and the response is lost.

**Worked answer** — The local outbox retains the operation ID. Retry the same operation. The server returns the recorded outcome and the client persists the acknowledgment. If revision 9 was edited locally meanwhile, keep it pending with the correct expected server revision. Test a crash before and after acknowledgment persistence.
