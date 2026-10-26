# Two-session submission lab

## Setup

Use a disposable PostgreSQL database and two psql sessions connected to the same database. The lab creates the study_submission_lab schema and fails if it already exists. It expects PostgreSQL's default Read Committed isolation. From this directory run

~~~sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f concurrent-submission.sql
~~~

Use your local connection method if the environment variable is unavailable. Do not run against a shared or production database.

## Observe a retry

In session A run

~~~sql
BEGIN;
SELECT study_submission_lab.submit_attempt(1, 'op-1', 'draft A');
~~~

Expect accepted. Leave the transaction open. In session B run

~~~sql
SELECT study_submission_lab.submit_attempt(1, 'op-1', 'draft A');
~~~

B waits for A. Run COMMIT in A. B should return existing. Then run in B

~~~sql
SELECT study_submission_lab.submit_attempt(1, 'op-2', 'draft B');
SELECT study_submission_lab.submit_attempt(1, 'op-1', 'changed draft');
SELECT * FROM study_submission_lab.assessments;
SELECT * FROM study_submission_lab.submissions;
~~~

Expect no_attempts, key_mismatch, remaining zero and one submission. To test a competing operation, create another assessment with one attempt, hold A's transaction after submitting, then submit a different ID for that assessment in B. After A commits, B should return no_attempts.

## Review

Repeat with A rolling back instead. B should then accept the operation. Explain why a response lost after commit must reuse the original ID. The lab returns a status only. A production implementation needs a persisted response, retention policy, deadlines, and handling for transaction failures.

When finished, close open transactions. If the database is disposable and the schema is no longer needed, explicitly remove the lab with

~~~sql
DROP SCHEMA study_submission_lab CASCADE;
~~~

This removes the lab objects. Keep it out of shared databases.

