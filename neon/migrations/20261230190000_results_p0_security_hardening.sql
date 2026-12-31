-- P0 Results security hardening for the isolated Neon Preview branch.
-- Apply only to results-portal-preview. Never apply to Production.
BEGIN;

-- Public search reads from this owner-rights, security-barrier view only.
-- The API role receives no direct access to student/result base tables.
CREATE OR REPLACE VIEW public.published_results_public
WITH (security_barrier = true) AS
SELECT
  s.full_name AS student_name,
  s.registration_number,
  r.exam_name,
  r.exam_year,
  r.course_name,
  r.batch_name,
  r.grade,
  r.gpa,
  r.outcome,
  r.certificate_number,
  r.published_at
FROM public.results AS r
JOIN public.result_students AS s ON s.id = r.student_id
WHERE r.publication_status = 'published'
  AND r.published_at IS NOT NULL;

REVOKE ALL PRIVILEGES ON TABLE
  public.result_students,
  public.results,
  public.published_results_public
FROM PUBLIC, sttc_results_preview_reader;
GRANT USAGE ON SCHEMA public TO sttc_results_preview_reader;
GRANT SELECT ON public.published_results_public TO sttc_results_preview_reader;

-- Remove accidental role inheritance: the NSDA DB role must not inherit
-- either Results Admin or Results Reader permissions.
REVOKE sttc_results_preview_admin, sttc_results_preview_reader
FROM sttc_nsda_preview;

-- Admin may inspect staging and published data, but cannot mutate any table
-- directly. All state transitions and result writes go through controlled
-- SECURITY DEFINER functions below.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
ON TABLE
  public.result_students,
  public.results,
  public.result_import_batches,
  public.result_import_rows,
  public.result_audit_log
FROM sttc_results_preview_admin;
GRANT SELECT ON TABLE
  public.result_students,
  public.results,
  public.result_import_batches,
  public.result_import_rows,
  public.result_audit_log
TO sttc_results_preview_admin;

REVOKE ALL ON SEQUENCE public.result_audit_log_id_seq
FROM sttc_results_preview_admin;

-- Existing approval/publish functions execute with their trusted owner rights.
-- The fixed search_path prevents object-shadowing attacks.
ALTER FUNCTION private.approve_result_import_batch(uuid,text,text)
  SECURITY DEFINER;
ALTER FUNCTION private.approve_result_import_batch(uuid,text,text)
  SET search_path TO pg_catalog, public, private;
ALTER FUNCTION private.publish_result_import_batch(uuid,text,text)
  SECURITY DEFINER;
ALTER FUNCTION private.publish_result_import_batch(uuid,text,text)
  SET search_path TO pg_catalog, public, private;

-- Stage an import and its audit record atomically. The caller cannot choose
-- an initial batch state other than review_required, or row states other than
-- pending_review/invalid.
CREATE OR REPLACE FUNCTION private.stage_result_import_batch(
  _source_filename text,
  _uploaded_by text,
  _uploaded_by_email text,
  _rows jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO pg_catalog, public, private
AS $function$
DECLARE
  new_batch_id uuid;
  total_count integer;
  valid_count integer;
  invalid_count integer;
BEGIN
  IF coalesce(length(btrim(_source_filename)), 0) = 0
     OR coalesce(length(_uploaded_by), 0) = 0
     OR jsonb_typeof(_rows) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Invalid import batch payload';
  END IF;

  total_count := jsonb_array_length(_rows);
  IF total_count < 1 OR total_count > 5000 THEN
    RAISE EXCEPTION 'Import row count must be between 1 and 5000';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(_rows) AS x(
      row_number integer,
      registration_number text,
      full_name text,
      exam_name text,
      exam_year smallint,
      course_name text,
      batch_name text,
      grade text,
      gpa numeric,
      outcome text,
      certificate_number text,
      validation_errors jsonb,
      status text
    )
    WHERE x.status IS NULL
       OR x.status NOT IN ('pending_review', 'invalid')
       OR jsonb_typeof(x.validation_errors) IS DISTINCT FROM 'array'
       OR (x.status = 'pending_review' AND jsonb_array_length(x.validation_errors) <> 0)
       OR (x.status = 'invalid' AND jsonb_array_length(x.validation_errors) = 0)
       OR x.row_number IS NULL
       OR x.row_number < 2
       OR x.registration_number !~ '^[A-Z0-9][A-Z0-9-]{3,63}$'
       OR coalesce(length(btrim(x.full_name)), 0) NOT BETWEEN 1 AND 160
       OR coalesce(length(btrim(x.exam_name)), 0) NOT BETWEEN 1 AND 160
       OR x.exam_year NOT BETWEEN 2000 AND 2100
       OR coalesce(length(btrim(x.course_name)), 0) NOT BETWEEN 1 AND 160
       OR x.outcome NOT IN ('PASS', 'FAIL')
       OR (x.gpa IS NOT NULL AND x.gpa NOT BETWEEN 0 AND 5)
  ) THEN
    RAISE EXCEPTION 'Import rows contain invalid or privileged states';
  END IF;

  SELECT
    count(*) FILTER (WHERE x.status = 'pending_review')::integer,
    count(*) FILTER (WHERE x.status = 'invalid')::integer
  INTO valid_count, invalid_count
  FROM jsonb_to_recordset(_rows) AS x(status text);

  IF (
    SELECT count(DISTINCT x.row_number)
    FROM jsonb_to_recordset(_rows) AS x(row_number integer)
  ) <> total_count THEN
    RAISE EXCEPTION 'Import row numbers must be unique';
  END IF;

  INSERT INTO public.result_import_batches(
    source_filename, uploaded_by, uploaded_by_email, status,
    total_rows, valid_rows, invalid_rows
  )
  VALUES (
    left(_source_filename, 255), _uploaded_by, _uploaded_by_email,
    'review_required', total_count, valid_count, invalid_count
  )
  RETURNING id INTO new_batch_id;

  INSERT INTO public.result_import_rows(
    batch_id, row_number, registration_number, full_name, exam_name,
    exam_year, course_name, batch_name, grade, gpa, outcome,
    certificate_number, validation_errors, status
  )
  SELECT
    new_batch_id, x.row_number, x.registration_number, x.full_name,
    x.exam_name, x.exam_year, x.course_name, x.batch_name, x.grade,
    x.gpa, x.outcome, x.certificate_number, x.validation_errors, x.status
  FROM jsonb_to_recordset(_rows) AS x(
    row_number integer,
    registration_number text,
    full_name text,
    exam_name text,
    exam_year smallint,
    course_name text,
    batch_name text,
    grade text,
    gpa numeric,
    outcome text,
    certificate_number text,
    validation_errors jsonb,
    status text
  );

  INSERT INTO public.result_audit_log(
    batch_id, actor_id, actor_email, action, details
  )
  VALUES (
    new_batch_id, _uploaded_by, _uploaded_by_email, 'IMPORT',
    jsonb_build_object(
      'filename', left(_source_filename, 255),
      'totalRows', total_count,
      'validRows', valid_count,
      'invalidRows', invalid_count
    )
  );

  RETURN new_batch_id;
END;
$function$;

-- Reject staging batches without granting the application direct UPDATE.
CREATE OR REPLACE FUNCTION private.reject_result_import_batch(
  _batch_id uuid,
  _actor_id text,
  _actor_email text,
  _reason text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO pg_catalog, public, private
AS $function$
DECLARE
  batch_status text;
BEGIN
  IF coalesce(length(_actor_id), 0) = 0 THEN
    RAISE EXCEPTION 'An authenticated actor is required';
  END IF;

  SELECT status INTO batch_status
  FROM public.result_import_batches
  WHERE id = _batch_id
  FOR UPDATE;

  IF NOT FOUND OR batch_status NOT IN ('review_required', 'approved') THEN
    RAISE EXCEPTION 'Batch cannot be rejected in its current state';
  END IF;

  UPDATE public.result_import_rows
  SET status = 'rejected'
  WHERE batch_id = _batch_id
    AND status IN ('pending_review', 'invalid', 'approved');

  UPDATE public.result_import_batches
  SET status = 'rejected', reviewed_at = now()
  WHERE id = _batch_id;

  INSERT INTO public.result_audit_log(
    batch_id, actor_id, actor_email, action, details
  )
  VALUES (
    _batch_id, _actor_id, _actor_email, 'REJECT',
    jsonb_build_object('reason', left(coalesce(_reason, ''), 500))
  );
END;
$function$;

-- Explicitly expose only the workflow entry points to the Preview Admin role.
REVOKE ALL ON FUNCTION private.approve_result_import_batch(uuid,text,text)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.publish_result_import_batch(uuid,text,text)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.stage_result_import_batch(text,text,text,jsonb)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.reject_result_import_batch(uuid,text,text,text)
  FROM PUBLIC, sttc_results_preview_reader;

GRANT USAGE ON SCHEMA private TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.approve_result_import_batch(uuid,text,text)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.publish_result_import_batch(uuid,text,text)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.stage_result_import_batch(text,text,text,jsonb)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.reject_result_import_batch(uuid,text,text,text)
  TO sttc_results_preview_admin;

COMMIT;

       OR coalesce(length(btrim(x.full_name)), 0) NOT BETWEEN 1 AND 160
       OR coalesce(length(btrim(x.exam_name)), 0) NOT BETWEEN 1 AND 160
       OR x.exam_year NOT BETWEEN 2000 AND 2100
       OR coalesce(length(btrim(x.course_name)), 0) NOT BETWEEN 1 AND 160
       OR x.outcome NOT IN ('PASS', 'FAIL')
       OR (x.gpa IS NOT NULL AND x.gpa NOT BETWEEN 0 AND 5)
  ) THEN
    RAISE EXCEPTION 'Import rows contain invalid or privileged states';
  END IF;

  SELECT
    count(*) FILTER (WHERE x.status = 'pending_review')::integer,
    count(*) FILTER (WHERE x.status = 'invalid')::integer
  INTO valid_count, invalid_count
  FROM jsonb_to_recordset(_rows) AS x(status text);

  INSERT INTO public.result_import_batches(
    source_filename, uploaded_by, uploaded_by_email, status,
    total_rows, valid_rows, invalid_rows
  )
  VALUES (
    left(_source_filename, 255), _uploaded_by, _uploaded_by_email,
    'review_required', total_count, valid_count, invalid_count
  )
  RETURNING id INTO new_batch_id;

  INSERT INTO public.result_import_rows(
    batch_id, row_number, registration_number, full_name, exam_name,
    exam_year, course_name, batch_name, grade, gpa, outcome,
    certificate_number, validation_errors, status
  )
  SELECT
    new_batch_id, x.row_number, x.registration_number, x.full_name,
    x.exam_name, x.exam_year, x.course_name, x.batch_name, x.grade,
    x.gpa, x.outcome, x.certificate_number, x.validation_errors, x.status
  FROM jsonb_to_recordset(_rows) AS x(
    row_number integer,
    registration_number text,
    full_name text,
    exam_name text,
    exam_year smallint,
    course_name text,
    batch_name text,
    grade text,
    gpa numeric,
    outcome text,
    certificate_number text,
    validation_errors jsonb,
    status text
  );

  INSERT INTO public.result_audit_log(
    batch_id, actor_id, actor_email, action, details
  )
  VALUES (
    new_batch_id, _uploaded_by, _uploaded_by_email, 'IMPORT',
    jsonb_build_object(
      'filename', left(_source_filename, 255),
      'totalRows', total_count,
      'validRows', valid_count,
      'invalidRows', invalid_count
    )
  );

  RETURN new_batch_id;
END;
$function$;

-- Reject staging batches without granting the application direct UPDATE.
CREATE OR REPLACE FUNCTION private.reject_result_import_batch(
  _batch_id uuid,
  _actor_id text,
  _actor_email text,
  _reason text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO pg_catalog, public, private
AS $function$
DECLARE
  batch_status text;
BEGIN
  IF coalesce(length(_actor_id), 0) = 0 THEN
    RAISE EXCEPTION 'An authenticated actor is required';
  END IF;

  SELECT status INTO batch_status
  FROM public.result_import_batches
  WHERE id = _batch_id
  FOR UPDATE;

  IF NOT FOUND OR batch_status NOT IN ('review_required', 'approved') THEN
    RAISE EXCEPTION 'Batch cannot be rejected in its current state';
  END IF;

  UPDATE public.result_import_rows
  SET status = 'rejected'
  WHERE batch_id = _batch_id
    AND status IN ('pending_review', 'invalid', 'approved');

  UPDATE public.result_import_batches
  SET status = 'rejected', reviewed_at = now()
  WHERE id = _batch_id;

  INSERT INTO public.result_audit_log(
    batch_id, actor_id, actor_email, action, details
  )
  VALUES (
    _batch_id, _actor_id, _actor_email, 'REJECT',
    jsonb_build_object('reason', left(coalesce(_reason, ''), 500))
  );
END;
$function$;

-- Explicitly expose only the workflow entry points to the Preview Admin role.
REVOKE ALL ON FUNCTION private.approve_result_import_batch(uuid,text,text)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.publish_result_import_batch(uuid,text,text)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.stage_result_import_batch(text,text,text,jsonb)
  FROM PUBLIC, sttc_results_preview_reader;
REVOKE ALL ON FUNCTION private.reject_result_import_batch(uuid,text,text,text)
  FROM PUBLIC, sttc_results_preview_reader;

GRANT USAGE ON SCHEMA private TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.approve_result_import_batch(uuid,text,text)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.publish_result_import_batch(uuid,text,text)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.stage_result_import_batch(text,text,text,jsonb)
  TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.reject_result_import_batch(uuid,text,text,text)
  TO sttc_results_preview_admin;

COMMIT;
