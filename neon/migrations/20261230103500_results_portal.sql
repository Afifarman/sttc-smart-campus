-- STTC Online Results Portal — Preview-only schema.
-- Apply only to the isolated Neon results-portal-preview branch.
-- No learner/result rows are seeded by this migration.
CREATE TABLE IF NOT EXISTS public.result_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number text NOT NULL UNIQUE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 1 AND 160),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT result_students_registration_format
    CHECK (registration_number ~ '^[A-Z0-9][A-Z0-9-]{3,63}$')
);

CREATE TABLE IF NOT EXISTS public.results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.result_students(id) ON DELETE RESTRICT,
  exam_name text NOT NULL CHECK (char_length(trim(exam_name)) BETWEEN 1 AND 160),
  exam_year smallint NOT NULL CHECK (exam_year BETWEEN 2000 AND 2100),
  course_name text NOT NULL CHECK (char_length(trim(course_name)) BETWEEN 1 AND 160),
  batch_name text,
  grade text,
  gpa numeric(4,2) CHECK (gpa IS NULL OR (gpa >= 0 AND gpa <= 5)),
  outcome text NOT NULL CHECK (outcome IN ('PASS', 'FAIL')),
  certificate_number text UNIQUE,
  publication_status text NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT results_publication_consistency CHECK (
    (publication_status = 'draft' AND published_at IS NULL)
    OR (publication_status = 'published' AND published_at IS NOT NULL)
  ),
  CONSTRAINT results_student_exam_unique UNIQUE (student_id, exam_name, exam_year)
);

CREATE INDEX IF NOT EXISTS results_public_search_idx
  ON public.results (exam_year, student_id)
  WHERE publication_status = 'published';

CREATE INDEX IF NOT EXISTS result_students_registration_lookup_idx
  ON public.result_students (upper(registration_number));

COMMENT ON TABLE public.result_students IS
  'STTC learner identity for result publication; never expose private identifiers publicly.';
COMMENT ON TABLE public.results IS
  'STTC internal result records; public API returns only published, approved public fields.';
