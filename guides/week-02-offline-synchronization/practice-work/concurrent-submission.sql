-- Run only in a disposable PostgreSQL database. Existing schema names cause an error.
BEGIN;
CREATE SCHEMA study_submission_lab;
CREATE TABLE study_submission_lab.assessments (
  id integer PRIMARY KEY,
  remaining integer NOT NULL CHECK (remaining >= 0)
);
CREATE TABLE study_submission_lab.submissions (
  assessment_id integer NOT NULL REFERENCES study_submission_lab.assessments(id),
  operation_id text NOT NULL CHECK (length(operation_id) > 0),
  content text NOT NULL,
  PRIMARY KEY (assessment_id, operation_id)
);
CREATE FUNCTION study_submission_lab.submit_attempt(
  p_assessment integer, p_operation text, p_content text
) RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  available integer;
  prior_content text;
BEGIN
  IF p_operation IS NULL OR length(p_operation) = 0 OR p_content IS NULL THEN
    RAISE EXCEPTION 'operation and content are required';
  END IF;
  SELECT remaining INTO available
    FROM study_submission_lab.assessments
    WHERE id = p_assessment FOR UPDATE;
  IF NOT FOUND THEN RETURN 'assessment_missing'; END IF;
  SELECT content INTO prior_content
    FROM study_submission_lab.submissions
    WHERE assessment_id = p_assessment AND operation_id = p_operation;
  IF FOUND THEN
    IF prior_content IS DISTINCT FROM p_content THEN RETURN 'key_mismatch'; END IF;
    RETURN 'existing';
  END IF;
  IF available = 0 THEN RETURN 'no_attempts'; END IF;
  INSERT INTO study_submission_lab.submissions VALUES (p_assessment, p_operation, p_content);
  UPDATE study_submission_lab.assessments SET remaining = remaining - 1 WHERE id = p_assessment;
  RETURN 'accepted';
END;
$$;
INSERT INTO study_submission_lab.assessments VALUES (1, 1);
COMMIT;

