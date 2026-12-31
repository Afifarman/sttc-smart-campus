-- STTC public admission intake. Apply to the intended Supabase project only
-- after review and explicit project-owner approval.
create table if not exists public.admission_applications (
  id uuid primary key default gen_random_uuid(),
  application_code text not null unique
    check (application_code ~ '^STTC-[0-9]{4}-[A-F0-9]{8}$'),
  institute_slug text not null default 'sttc-rangpur'
    check (institute_slug = 'sttc-rangpur'),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone text not null check (phone ~ '^\+?[0-9][0-9 ()-]{7,18}$'),
  email text check (email is null or char_length(email) <= 254),
  course_name text not null check (char_length(btrim(course_name)) between 2 and 120),
  preferred_batch text check (preferred_batch is null or char_length(preferred_batch) <= 100),
  education_level text check (education_level is null or char_length(education_level) <= 120),
  consent boolean not null check (consent is true),
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'shortlisted', 'rejected', 'enrolled')),
  submission_day date not null default (timezone('Asia/Dhaka', now())::date),
  created_at timestamptz not null default now()
);

create index if not exists admission_applications_created_at_idx
  on public.admission_applications(created_at desc);
create index if not exists admission_applications_phone_idx
  on public.admission_applications(phone, created_at desc);
create unique index if not exists admission_applications_daily_dedupe_idx
  on public.admission_applications(phone, course_name, submission_day);

alter table public.admission_applications enable row level security;

drop policy if exists "public can submit admission applications" on public.admission_applications;
create policy "public can submit admission applications"
  on public.admission_applications
  for insert
  to anon, authenticated
  with check (
    application_code ~ '^STTC-[0-9]{4}-[A-F0-9]{8}$'
    and institute_slug = 'sttc-rangpur'
    and char_length(btrim(full_name)) between 2 and 100
    and phone ~ '^\+?[0-9][0-9 ()-]{7,18}$'
    and char_length(btrim(course_name)) between 2 and 120
    and consent is true
    and status = 'submitted'
  );

drop policy if exists "authorized staff can read admission applications" on public.admission_applications;
create policy "authorized staff can read admission applications"
  on public.admission_applications
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.erp_user_roles ur
      join public.erp_institutes i on i.id = ur.institute_id
      where i.slug = admission_applications.institute_slug
        and ur.user_id = auth.uid()
        and ur.is_active
        and ur.role_key in ('super_admin', 'institute_admin', 'academic_coordinator', 'document_officer')
    )
  );

grant insert (
  application_code, institute_slug, full_name, phone, email,
  course_name, preferred_batch, education_level, consent
) on public.admission_applications to anon, authenticated;
grant select on public.admission_applications to authenticated;
revoke update, delete, truncate, references, trigger
  on public.admission_applications from anon, authenticated;
revoke all on public.admission_applications from public;

comment on table public.admission_applications is
  'Public admission intake. Anonymous users may submit only; authorized STTC staff may read. No public read/update/delete.';
