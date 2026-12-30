-- Public notice board: expose only explicitly issued STTC notices.
-- Apply through the approved Supabase migration workflow; this PR does not run SQL.

create or replace function public.get_public_sttc_notices()
returns table (
  id uuid,
  title text,
  document_no text,
  subject text,
  issue_date date
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select
    r.id,
    r.title,
    nullif(r.payload ->> 'document_no', ''),
    nullif(r.payload ->> 'subject', ''),
    case
      when coalesce(r.payload ->> 'issue_date', '') ~ '^\\d{4}-\\d{2}-\\d{2}$'
        then (r.payload ->> 'issue_date')::date
      else null
    end
  from public.erp_records as r
  join public.erp_institutes as i on i.id = r.institute_id
  where i.slug = 'sttc-rangpur'
    and r.module_key = 'documents'
    and r.archived_at is null
    and r.status = 'active'
    and r.payload ->> 'document_type' = 'Notice'
    and r.payload ->> 'status' = 'Issued'
  order by
    case
      when coalesce(r.payload ->> 'issue_date', '') ~ '^\\d{4}-\\d{2}-\\d{2}$'
        then (r.payload ->> 'issue_date')::date
      else null
    end desc nulls last,
    r.created_at desc;
$$;

revoke all on function public.get_public_sttc_notices() from public;
grant execute on function public.get_public_sttc_notices() to anon, authenticated;
