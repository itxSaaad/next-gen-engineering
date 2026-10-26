# Three-way merge and conflict policy

## Decision in context

| Question | Application |
| --- | --- |
| What | Reconcile independent edits against a common base |
| Who | Client and domain owners |
| When | When a stale revision is rejected |
| Where | Base, local draft and current server state |
| Why | Preserve nonoverlapping edits while surfacing conflicts |
| How | Compare each side with the base and validate the result |
| How much | Track conflicts per field and unresolved drafts |

## Compare three versions

A three-way merge needs the version the editor started from, its local changes and the current server version. For each independent field, take the changed side when the other side still equals the base. If both sides changed to the same value, keep that value. If both changed differently, flag a conflict.

## Worked example

The base has title “Draft” and count 2. The local editor changes the title to “Summary”. The server changes count to 3. The merged result can be title “Summary” and count 3. If the server also changes the title to “Overview”, the title needs a decision.

## Where simple rules fail

Fields can be coupled. A start date and end date may each merge cleanly while the combined range is invalid. Lists need stable item identities and a deletion policy. Text editing may require a text merge algorithm or an explicit conflict view. A patch format describes changes and does not itself resolve conflicts.

## Exercise and expected result

Implement the field rules for scalar values and test unchanged, one-sided, equal and divergent edits. Validate the merged object and submit against the latest server revision. If the server changes again, repeat conflict detection with a bounded retry or return the conflict.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396.html)
- [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

