# Worked discussion

## Week 01 — Change a business rule

**Exercise** — A reporting application changes how it rounds a total. Identify the affected modules and tests.

**Worked answer** — Put the rounding policy in the domain calculation and test boundary values, negative adjustments and currency precision. The controller retains its transport contract. Verify that stored historical totals follow the intended policy before changing existing records.
