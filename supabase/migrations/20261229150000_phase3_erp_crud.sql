-- STTC Phase 3 operational CRUD foundation.
-- Apply only after explicit approval in the intended Supabase project.
-- This migration creates schema/policies; it does not create Auth users or import personal data.

create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.erp_institutes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

insert into public.erp_institutes (slug, name)
values ('sttc-rangpur', 'Success Technical Training Center, Rangpur')
on conflict (slug) do nothing;

create table if not exists public.erp_roles (
  role_key text primary key,
  role_name text not null
);

insert into public.erp_roles(role_key, role_name) values
('super_admin','Platform Super Admin'),('institute_admin','Institute Admin'),('dept_head','Department Head'),
('academic_coordinator','Academic Coordinator'),('trainer','Trainer'),('assessor','Assessor'),
('accounts_officer','Accounts Officer'),('stipend_officer','Stipend Officer'),('inventory_officer','Inventory Officer'),
('document_officer','Document Officer'),('auditor','Auditor'),('trainee','Trainee')
on conflict (role_key) do nothing;

create table if not exists public.erp_user_roles (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.erp_institutes(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  role_key text not null references public.erp_roles(role_key),
  department_id uuid,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists erp_user_roles_unique_scope_idx
  on public.erp_user_roles(institute_id, user_id, role_key, coalesce(department_id, '00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.erp_role_permissions (
  role_key text not null references public.erp_roles(role_key) on delete cascade,
  module_key text not null check (module_key in ('admin','students','courses','nsda','attendance','inventory','finance','stipend','documents','reports')),
  can_read boolean not null default false,
  can_create boolean not null default false,
  can_update boolean not null default false,
  can_delete boolean not null default false,
  primary key(role_key,module_key)
);

insert into public.erp_role_permissions(role_key,module_key,can_read,can_create,can_update,can_delete)
select r.role_key, m.module_key,
  (r.role_key in ('super_admin','institute_admin','auditor') or (r.role_key='dept_head' and m.module_key in ('students','courses','attendance','reports')) or (r.role_key='academic_coordinator' and m.module_key in ('students','courses','attendance','nsda','reports')) or (r.role_key='trainer' and m.module_key in ('courses','attendance','students')) or (r.role_key='assessor' and m.module_key in ('nsda','students')) or (r.role_key='accounts_officer' and m.module_key in ('finance','reports')) or (r.role_key='stipend_officer' and m.module_key in ('stipend','students','attendance','reports')) or (r.role_key='inventory_officer' and m.module_key in ('inventory','reports')) or (r.role_key='document_officer' and m.module_key in ('documents','students')) or (r.role_key='trainee' and m.module_key='students')),
  (r.role_key in ('super_admin','institute_admin') or (r.role_key='dept_head' and m.module_key in ('students','courses','attendance')) or (r.role_key='academic_coordinator' and m.module_key in ('students','courses','attendance','nsda')) or (r.role_key='trainer' and m.module_key='attendance') or (r.role_key='assessor' and m.module_key='nsda') or (r.role_key='accounts_officer' and m.module_key='finance') or (r.role_key='stipend_officer' and m.module_key='stipend') or (r.role_key='inventory_officer' and m.module_key='inventory') or (r.role_key='document_officer' and m.module_key='documents')),
  (r.role_key in ('super_admin','institute_admin') or (r.role_key='dept_head' and m.module_key in ('students','courses','attendance')) or (r.role_key='academic_coordinator' and m.module_key in ('students','courses','attendance','nsda')) or (r.role_key='trainer' and m.module_key='attendance') or (r.role_key='assessor' and m.module_key='nsda') or (r.role_key='accounts_officer' and m.module_key='finance') or (r.role_key='stipend_officer' and m.module_key='stipend') or (r.role_key='inventory_officer' and m.module_key='inventory') or (r.role_key='document_officer' and m.module_key='documents')),
  (r.role_key in ('super_admin','institute_admin'))
from public.erp_roles r
cross join (values ('admin'),('students'),('courses'),('nsda'),('attendance'),('inventory'),('finance'),('stipend'),('documents'),('reports')) as m(module_key)
on conflict (role_key,module_key) do nothing;

create table if not exists public.erp_records (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.erp_institutes(id),
  module_key text not null check (module_key in ('admin','students','courses','nsda','attendance','inventory','finance','stipend','documents','reports')),
  department_id uuid,
  assigned_user_id uuid references auth.users(id) on delete set null,
  subject_user_id uuid references auth.users(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active','draft','pending','approved','rejected','closed')),
  created_by uuid not null references auth.users(id),
  updated_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create index if not exists erp_records_scope_idx on public.erp_records(institute_id,module_key,updated_at desc) where archived_at is null;
create index if not exists erp_user_roles_user_idx on public.erp_user_roles(user_id,institute_id) where is_active;

create table if not exists public.erp_audit_events (
  id bigint generated always as identity primary key,
  institute_id uuid not null,
  record_id uuid not null,
  module_key text not null,
  department_id uuid,
  assigned_user_id uuid,
  subject_user_id uuid,
  actor_id uuid,
  action text not null,
  before_data jsonb,
  after_data jsonb,
  occurred_at timestamptz not null default now()
);
create index if not exists erp_audit_scope_idx on public.erp_audit_events(institute_id,module_key,occurred_at desc);

create or replace function private.erp_has_permission(_institute_id uuid, _module text, _action text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.erp_user_roles ur
    join public.erp_role_permissions rp on rp.role_key = ur.role_key
    where ur.user_id = auth.uid()
      and ur.institute_id = _institute_id
      and ur.is_active
      and rp.module_key = _module
      and case _action
        when 'read' then rp.can_read
        when 'create' then rp.can_create
        when 'update' then rp.can_update
        when 'delete' then rp.can_delete
        else false
      end
  );
$$;
revoke all on function private.erp_has_permission(uuid,text,text) from public, anon;
grant execute on function private.erp_has_permission(uuid,text,text) to authenticated;

create or replace function private.erp_has_record_permission(
  _institute_id uuid, _module text, _action text,
  _department_id uuid, _assigned_user_id uuid, _subject_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $
  select exists (
    select 1 from public.erp_user_roles ur
    join public.erp_role_permissions rp on rp.role_key = ur.role_key
    where ur.user_id = auth.uid() and ur.institute_id = _institute_id
      and ur.is_active and rp.module_key = _module
      and case _action when 'read' then rp.can_read when 'create' then rp.can_create
        when 'update' then rp.can_update when 'delete' then rp.can_delete else false end
      and (
        ur.role_key in ('super_admin', 'institute_admin')
        or (ur.role_key in ('dept_head', 'academic_coordinator')
            and ur.department_id is not null and ur.department_id = _department_id)
        or (ur.role_key in ('trainer', 'assessor', 'accounts_officer',
          'stipend_officer', 'inventory_officer', 'document_officer', 'auditor')
            and _assigned_user_id = auth.uid())
        or (ur.role_key = 'trainee' and _subject_user_id = auth.uid())
      )
  );
$;
revoke all on function private.erp_has_record_permission(uuid,text,text,uuid,uuid,uuid) from public, anon;
grant execute on function private.erp_has_record_permission(uuid,text,text,uuid,uuid,uuid) to authenticated;


-- Enforce immutable tenant identity and distinguish UPDATE from soft-DELETE.
-- The UI uses archived_at as a reversible-free, audited soft-delete marker.
create or replace function private.erp_guard_record_mutation()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.id is distinct from old.id
     or new.institute_id is distinct from old.institute_id
     or new.module_key is distinct from old.module_key
     or new.department_id is distinct from old.department_id
     or new.assigned_user_id is distinct from old.assigned_user_id
     or new.subject_user_id is distinct from old.subject_user_id
     or new.created_by is distinct from old.created_by
     or new.created_at is distinct from old.created_at then
    raise exception 'ERP record identity and ownership fields are immutable'
      using errcode = '42501';
  end if;

  if old.archived_at is distinct from new.archived_at then
    if old.archived_at is not null or new.archived_at is null
       or not private.erp_has_record_permission(old.institute_id, old.module_key, 'delete', old.department_id, old.assigned_user_id, old.subject_user_id) then
      raise exception 'You do not have permission to archive this ERP record'
        using errcode = '42501';
    end if;
  elsif not private.erp_has_record_permission(old.institute_id, old.module_key, 'update', old.department_id, old.assigned_user_id, old.subject_user_id) then
    raise exception 'You do not have permission to update this ERP record'
      using errcode = '42501';
  end if;

  return new;
end;
$;
revoke all on function private.erp_guard_record_mutation() from public, anon, authenticated;

create or replace function private.erp_touch_record()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.erp_audit_record()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  old_row jsonb;
  new_row jsonb;
  target_row public.erp_records%rowtype;
begin
  if tg_op = 'UPDATE' then old_row := to_jsonb(old); new_row := to_jsonb(new); target_row := new;
  elsif tg_op = 'INSERT' then new_row := to_jsonb(new); target_row := new;
  else old_row := to_jsonb(old); target_row := old;
  end if;
  insert into public.erp_audit_events(
    institute_id,record_id,module_key,department_id,assigned_user_id,subject_user_id,
    actor_id,action,before_data,after_data
  )
  values (target_row.institute_id,target_row.id,target_row.module_key,target_row.department_id,
    target_row.assigned_user_id,target_row.subject_user_id,auth.uid(),tg_op,old_row,new_row);
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;
revoke all on function private.erp_audit_record() from public, anon, authenticated;
revoke all on function private.erp_touch_record() from public, anon;

drop trigger if exists erp_records_guard on public.erp_records;
create trigger erp_records_guard before update on public.erp_records for each row execute function private.erp_guard_record_mutation();
drop trigger if exists erp_records_touch on public.erp_records;
create trigger erp_records_touch before update on public.erp_records for each row execute function private.erp_touch_record();
drop trigger if exists erp_records_audit on public.erp_records;
create trigger erp_records_audit after insert or update or delete on public.erp_records for each row execute function private.erp_audit_record();

alter table public.erp_institutes enable row level security;
alter table public.erp_roles enable row level security;
alter table public.erp_user_roles enable row level security;
alter table public.erp_role_permissions enable row level security;
alter table public.erp_records enable row level security;
alter table public.erp_audit_events enable row level security;

drop policy if exists "erp institute member read" on public.erp_institutes;
create policy "erp institute member read" on public.erp_institutes for select to authenticated
using (exists(select 1 from public.erp_user_roles ur where ur.institute_id=id and ur.user_id=auth.uid() and ur.is_active));

drop policy if exists "erp roles read" on public.erp_roles;
create policy "erp roles read" on public.erp_roles for select to authenticated using (true);

drop policy if exists "erp own role assignments read" on public.erp_user_roles;
create policy "erp own role assignments read" on public.erp_user_roles for select to authenticated using (user_id=auth.uid());

drop policy if exists "erp records scoped read" on public.erp_records;
create policy "erp records scoped read" on public.erp_records for select to authenticated
using (archived_at is null and private.erp_has_record_permission(institute_id,module_key,'read',department_id,assigned_user_id,subject_user_id));
drop policy if exists "erp records scoped create" on public.erp_records;
create policy "erp records scoped create" on public.erp_records for insert to authenticated
with check (
  private.erp_has_record_permission(institute_id,module_key,'create',department_id,assigned_user_id,subject_user_id)
  and created_by=auth.uid() and updated_by=auth.uid()
  and (assigned_user_id is null or assigned_user_id=auth.uid()
       or exists(select 1 from public.erp_user_roles ur where ur.user_id=auth.uid()
         and ur.institute_id=institute_id and ur.is_active
         and ur.role_key in ('super_admin','institute_admin')))
);
drop policy if exists "erp records scoped update" on public.erp_records;
create policy "erp records scoped update" on public.erp_records for update to authenticated
using (archived_at is null and (
  private.erp_has_record_permission(institute_id,module_key,'update',department_id,assigned_user_id,subject_user_id)
  or private.erp_has_record_permission(institute_id,module_key,'delete',department_id,assigned_user_id,subject_user_id)
))
with check ((
  private.erp_has_record_permission(institute_id,module_key,'update',department_id,assigned_user_id,subject_user_id)
  or private.erp_has_record_permission(institute_id,module_key,'delete',department_id,assigned_user_id,subject_user_id)
) and updated_by=auth.uid());
-- Hard delete is intentionally unavailable. The UI uses audited soft-archive.
drop policy if exists "erp audit scoped read" on public.erp_audit_events;
create policy "erp audit scoped read" on public.erp_audit_events for select to authenticated
using (private.erp_has_record_permission(institute_id,module_key,'read',department_id,assigned_user_id,subject_user_id));

grant select on public.erp_institutes, public.erp_roles, public.erp_user_roles to authenticated;
grant select, insert, update on public.erp_records to authenticated;
grant select on public.erp_audit_events to authenticated;
revoke all on public.erp_role_permissions from anon, authenticated;
revoke insert, update, delete on public.erp_audit_events from anon, authenticated;

-- BOOTSTRAP (manual, after a trusted staff Auth user is created):
-- insert into public.erp_user_roles(institute_id,user_id,role_key)
-- select i.id, '<AUTH_USER_UUID>'::uuid, 'institute_admin'
-- from public.erp_institutes i where i.slug='sttc-rangpur';
