-- Repair two tenant-scope predicates that were corrupted in the live schema.
-- This migration is intentionally additive and must be applied only to an isolated Preview DB.
-- Do not apply to the linked Production Supabase project.

drop policy if exists "erp institute member read" on public.erp_institutes;
create policy "erp institute member read"
  on public.erp_institutes
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.erp_user_roles ur
      where ur.institute_id = erp_institutes.id
        and ur.user_id = (select auth.uid())
        and ur.is_active
    )
  );

drop policy if exists "erp records scoped create" on public.erp_records;
create policy "erp records scoped create"
  on public.erp_records
  for insert
  to authenticated
  with check (
    private.erp_has_record_permission(
      erp_records.institute_id,
      erp_records.module_key,
      'create',
      erp_records.department_id,
      erp_records.assigned_user_id,
      erp_records.subject_user_id
    )
    and erp_records.created_by = (select auth.uid())
    and erp_records.updated_by = (select auth.uid())
    and (
      erp_records.assigned_user_id is null
      or erp_records.assigned_user_id = (select auth.uid())
      or exists (
        select 1
        from public.erp_user_roles ur
        where ur.user_id = (select auth.uid())
          and ur.institute_id = erp_records.institute_id
          and ur.is_active
          and ur.role_key in ('super_admin', 'institute_admin')
      )
    )
  );
