-- STTC Admin Result Management.
-- Apply only to the isolated Neon results-portal-preview branch.
-- The sttc_results_preview_admin role must be provisioned separately with a Preview-only connection.
CREATE TABLE IF NOT EXISTS public.result_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_filename text NOT NULL,
  uploaded_by text NOT NULL,
  uploaded_by_email text,
  status text NOT NULL DEFAULT 'review_required'
    CHECK (status IN ('review_required','approved','rejected','published')),
  total_rows integer NOT NULL DEFAULT 0 CHECK (total_rows >= 0),
  valid_rows integer NOT NULL DEFAULT 0 CHECK (valid_rows >= 0),
  invalid_rows integer NOT NULL DEFAULT 0 CHECK (invalid_rows >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  published_at timestamptz
);
CREATE TABLE IF NOT EXISTS public.result_import_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.result_import_batches(id) ON DELETE CASCADE,
  row_number integer NOT NULL CHECK (row_number > 0),
  registration_number text NOT NULL,
  full_name text NOT NULL,
  exam_name text NOT NULL,
  exam_year smallint NOT NULL,
  course_name text NOT NULL,
  batch_name text,
  grade text,
  gpa numeric(4,2),
  outcome text NOT NULL,
  certificate_number text,
  validation_errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review','invalid','approved','rejected','published')),
  result_id uuid REFERENCES public.results(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(batch_id,row_number)
);
CREATE INDEX IF NOT EXISTS result_import_batches_created_idx ON public.result_import_batches(created_at DESC);
CREATE INDEX IF NOT EXISTS result_import_rows_batch_idx ON public.result_import_rows(batch_id,row_number);
CREATE TABLE IF NOT EXISTS public.result_audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_id uuid REFERENCES public.result_import_batches(id) ON DELETE SET NULL,
  actor_id text NOT NULL,
  actor_email text,
  action text NOT NULL CHECK (action IN ('IMPORT','APPROVE','REJECT','PUBLISH')),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

CREATE OR REPLACE FUNCTION private.approve_result_import_batch(
  _batch_id uuid, _actor_id text, _actor_email text
) RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $$
DECLARE b public.result_import_batches%rowtype; approved_count integer; invalid_count integer;
BEGIN
  SELECT * INTO b FROM public.result_import_batches WHERE id=_batch_id FOR UPDATE;
  IF NOT FOUND OR b.status<>'review_required' THEN
    RAISE EXCEPTION 'Batch is not awaiting review';
  END IF;
  SELECT count(*) FILTER (WHERE status='pending_review'),
         count(*) FILTER (WHERE status='invalid')
    INTO approved_count,invalid_count
    FROM public.result_import_rows WHERE batch_id=_batch_id;
  IF approved_count=0 OR invalid_count<>0 OR approved_count<>b.total_rows OR b.invalid_rows<>0 THEN
    RAISE EXCEPTION 'Every import row must pass validation before approval';
  END IF;
  UPDATE public.result_import_rows SET status='approved'
    WHERE batch_id=_batch_id AND status='pending_review';
  UPDATE public.result_import_batches SET status='approved',reviewed_at=now()
    WHERE id=_batch_id;
  INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details)
    VALUES(_batch_id,_actor_id,_actor_email,'APPROVE',jsonb_build_object('approved_rows',approved_count));
  RETURN approved_count;
END;
$$;
REVOKE ALL ON FUNCTION private.approve_result_import_batch(uuid,text,text) FROM PUBLIC;

CREATE OR REPLACE FUNCTION private.publish_result_import_batch(
  _batch_id uuid, _actor_id text, _actor_email text
) RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  batch_row public.result_import_batches%rowtype;
  approved_count integer;
  inserted_count integer;
  mapped_count integer;
BEGIN
  SELECT * INTO batch_row FROM public.result_import_batches WHERE id = _batch_id FOR UPDATE;
  IF NOT FOUND OR batch_row.status <> 'approved' THEN
    RAISE EXCEPTION 'Import batch is not approved';
  END IF;
  SELECT count(*) INTO approved_count FROM public.result_import_rows
    WHERE batch_id = _batch_id AND status = 'approved';
  IF approved_count = 0 OR approved_count <> batch_row.total_rows OR batch_row.invalid_rows <> 0 THEN
    RAISE EXCEPTION 'All rows must be valid and approved before publication';
  END IF;
  INSERT INTO public.result_students (registration_number, full_name)
    SELECT DISTINCT registration_number, full_name FROM public.result_import_rows
    WHERE batch_id = _batch_id AND status = 'approved'
    ON CONFLICT (registration_number) DO UPDATE SET full_name = EXCLUDED.full_name
      WHERE lower(public.result_students.full_name) = lower(EXCLUDED.full_name);
  SELECT count(*) INTO mapped_count FROM public.result_import_rows ir
    JOIN public.result_students s ON upper(s.registration_number)=upper(ir.registration_number)
      AND lower(s.full_name)=lower(ir.full_name)
    WHERE ir.batch_id=_batch_id AND ir.status='approved';
  IF mapped_count <> approved_count THEN
    RAISE EXCEPTION 'Student identity mismatch; review import data before publishing';
  END IF;
  INSERT INTO public.results (
    student_id, exam_name, exam_year, course_name, batch_name, grade, gpa, outcome,
    certificate_number, publication_status, published_at
  )
  SELECT s.id, ir.exam_name, ir.exam_year, ir.course_name, ir.batch_name, ir.grade, ir.gpa,
    ir.outcome, ir.certificate_number, 'published', now()
  FROM public.result_import_rows ir
  JOIN public.result_students s ON upper(s.registration_number)=upper(ir.registration_number)
    AND lower(s.full_name)=lower(ir.full_name)
  WHERE ir.batch_id=_batch_id AND ir.status='approved'
  ON CONFLICT (student_id, exam_name, exam_year) DO NOTHING;
  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  IF inserted_count <> approved_count THEN
    RAISE EXCEPTION 'A duplicate result was detected during publication; no rows were published';
  END IF;
  UPDATE public.result_import_rows ir SET status='published', result_id=r.id
  FROM public.result_students s JOIN public.results r ON r.student_id=s.id
  WHERE ir.batch_id=_batch_id AND ir.status='approved'
    AND upper(s.registration_number)=upper(ir.registration_number)
    AND lower(s.full_name)=lower(ir.full_name)
    AND r.exam_name=ir.exam_name AND r.exam_year=ir.exam_year;
  UPDATE public.result_import_batches SET status='published',published_at=now() WHERE id=_batch_id;
  INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details)
    VALUES(_batch_id,_actor_id,_actor_email,'PUBLISH',jsonb_build_object('published_rows',inserted_count));
  RETURN inserted_count;
END;
$$;
REVOKE ALL ON FUNCTION private.publish_result_import_batch(uuid,text,text) FROM PUBLIC;

-- Least privilege: admin role can stage imports and read/write only the result records.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM sttc_results_preview_admin;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM sttc_results_preview_admin;
GRANT USAGE ON SCHEMA public, private TO sttc_results_preview_admin;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.result_import_batches, public.result_import_rows, public.result_audit_log TO sttc_results_preview_admin;
GRANT USAGE, SELECT ON SEQUENCE public.result_audit_log_id_seq TO sttc_results_preview_admin;
GRANT SELECT, INSERT, UPDATE ON public.result_students, public.results TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.approve_result_import_batch(uuid,text,text) TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.publish_result_import_batch(uuid,text,text) TO sttc_results_preview_admin;
GRANT SELECT ON public.result_import_batches, public.result_import_rows, public.result_audit_log TO sttc_results_preview_reader;
