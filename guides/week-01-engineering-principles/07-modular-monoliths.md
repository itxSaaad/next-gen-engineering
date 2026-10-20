# Modular monoliths and service boundaries

## Decision in context

| Question | Application |
| --- | --- |
| What | Separate business modules within one deployment |
| Who | Feature and platform owners |
| When | When business boundaries emerge |
| Where | Module APIs and deployment units |
| Why | Keep changes local while avoiding premature distribution |
| How | Define ownership and test dependencies |
| How much | Measure change coupling and deployment frequency |

## Start with a business boundary

A modular monolith deploys one application while organizing code around explicit modules. In a reporting product, billing owns invoices and reporting owns report definitions. Reporting requests an invoice summary through a billing contract. It does not update billing tables directly.

A layered monolith can still allow every feature to import every repository. A module boundary limits that access. Separate services add network failures, independent deployments and data ownership decisions. Start with the boundary that matches actual team and workload needs.

## Worked change

Billing changes how it calculates an invoice total. With a stable summary contract, reporting needs no change. If reporting reads billing tables directly, the schema migration can break it. Write a contract test for the summary and identify all callers before changing the response.

## When to split

A reporting worker needs ten times the CPU of the interactive application. First consider running the same code in a separate worker process. A service split becomes useful when independent ownership, release cadence or isolation justifies the additional network and data coordination.

## Exercise and expected result

Draw billing and reporting module dependencies. Change the invoice table name in the sketch. A correctly bounded reporting module still calls the summary contract. Explain where a shared database transaction ends and how a later service split would change that guarantee.

## Run the companion lab

From [practice-work](practice-work/README.md), run the following command with Node.js 22 or later.

~~~sh
node --test adjacent-lab.test.mjs
~~~

Inspect the [example implementation](practice-work/adjacent-lab.mjs) and [checks](practice-work/adjacent-lab.test.mjs). Change one input and predict the result before rerunning.

## Public references

- [Monolith First](https://martinfowler.com/bliki/MonolithFirst.html)
- [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html)

