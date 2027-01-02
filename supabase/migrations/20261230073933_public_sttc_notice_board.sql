-- Public STTC notice reads through narrowly scoped RLS policies.
-- No SECURITY DEFINER function: anonymous users can read only issued notice records.

drop function if exists public.get_public_sttc_notices();

drop policy if exists "public sttc institute lookup" on public.erp_institutes;
create policy "public sttc institute lookup"
on public.erp_institutes
for select
to anon
using (slug = 'sttc-rangpur');

revoke all on public.erp_institutes from anon;
grant select (id, slug) on public.erp_institutes to anon;

drop policy if exists "public issued STTC notices read" on public.erp_records;
create policy "public issued STTC notices read"
on public.erp_records
for select
to anon
using (
  module_key = 'documents'
  and archived_at is null
  and status = 'active'
  and payload @> '{"document_type":"Notice","status":"Issued"}'::jsonb
  and institute_id in (
    select id
    from public.erp_institutes
    where slug = 'sttc-rangpur'
  )
);

revoke all on public.erp_records from anon;
grant select (id, title, payload, created_at, institute_id, module_key, status, archived_at)
on public.erp_records to anon;
