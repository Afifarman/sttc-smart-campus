-- Private STTC feedback inbox. Public visitors may submit only.
-- Anonymous read, update and delete are intentionally unavailable.

create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  submission_code text not null unique
    check (submission_code ~ '^FDB-[A-F0-9]{10}$'),
  category text not null
    check (category in ('suggestion', 'complaint', 'service', 'other')),
  full_name text
    check (full_name is null or char_length(full_name) <= 100),
  contact text
    check (contact is null or char_length(contact) <= 254),
  message text not null
    check (char_length(btrim(message)) between 10 and 3000),
  consent boolean not null check (consent is true),
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'resolved', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists feedback_submissions_created_at_idx
  on public.feedback_submissions(created_at desc);
create index if not exists feedback_submissions_status_idx
  on public.feedback_submissions(status, created_at desc);

alter table public.feedback_submissions enable row level security;

drop policy if exists "public can submit feedback" on public.feedback_submissions;
create policy "public can submit feedback"
  on public.feedback_submissions
  for insert
  to anon, authenticated
  with check (
    submission_code ~ '^FDB-[A-F0-9]{10}$'
    and category in ('suggestion', 'complaint', 'service', 'other')
    and (full_name is null or char_length(full_name) <= 100)
    and (contact is null or char_length(contact) <= 254)
    and char_length(btrim(message)) between 10 and 3000
    and consent is true
    and status = 'submitted'
  );

drop policy if exists "authorized STTC staff can read feedback" on public.feedback_submissions;
create policy "authorized STTC staff can read feedback"
  on public.feedback_submissions
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.erp_user_roles ur
      join public.erp_institutes i on i.id = ur.institute_id
      where i.slug = 'sttc-rangpur'
        and ur.user_id = auth.uid()
        and ur.is_active
        and ur.role_key in ('super_admin', 'institute_admin', 'academic_coordinator', 'document_officer')
    )
  );

grant insert (submission_code, category, full_name, contact, message, consent)
  on public.feedback_submissions to anon, authenticated;
grant select on public.feedback_submissions to authenticated;
revoke update, delete, truncate, references, trigger
  on public.feedback_submissions from anon, authenticated;
revoke all on public.feedback_submissions from public;

comment on table public.feedback_submissions is
  'Private STTC feedback inbox. Public visitors can submit only; authorized STTC staff can read.';
