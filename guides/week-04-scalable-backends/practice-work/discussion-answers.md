# Worked discussion

## Week 04 — Size a connection budget

**Exercise** — A database permits 200 connections, with 40 reserved. Four API replicas each allow 20 connections and three workers each allow 20. Can two extra API replicas start during a release?

**Worked answer** — The steady application total is 140. Two extra pools add 40, bringing the total to 180 against the 160 application budget. Reduce overlap or adjust measured pool limits before releasing. Include relay and maintenance connections in the final calculation.
