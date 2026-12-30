-- STTC database performance follow-up.
-- Keep ERP role-permission catalog inaccessible to client roles; service/admin SQL only.
create index if not exists erp_records_assigned_user_idx on public.erp_records(assigned_user_id);
create index if not exists erp_records_created_by_idx on public.erp_records(created_by);
create index if not exists erp_records_updated_by_idx on public.erp_records(updated_by);
create index if not exists erp_user_roles_role_key_idx on public.erp_user_roles(role_key);

drop policy if exists "erp institute member read" on public.erp_institutes;
create policy "erp institute member read" on public.erp_institutes for select to authenticated
using (exists(select 1 from public.erp_user_roles ur where ur.institute_id=id and ur.user_id=(select auth.uid()) and ur.is_active));

drop policy if exists "erp own role assignments read" on public.erp_user_roles;
create policy "erp own role assignments read" on public.erp_user_roles for select to authenticated
using (user_id=(select auth.uid()));

drop policy if exists "erp records scoped create" on public.erp_records;
create policy "erp records scoped create" on public.erp_records for insert to authenticated
with check (
  private.erp_has_record_permission(institute_id,module_key,'create',department_id,assigned_user_id,subject_user_id)
  and created_by=(select auth.uid()) and updated_by=(select auth.uid())
  and (assigned_user_id is null or assigned_user_id=(select auth.uid())
       or exists(select 1 from public.erp_user_roles ur where ur.user_id=(select auth.uid())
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
) and updated_by=(select auth.uid()));

drop policy if exists "authorized staff can read admission applications" on public.admission_applications;
create policy "authorized staff can read admission applications"
  on public.admission_applications for select to authenticated
  using (
    exists (
      select 1 from public.erp_user_roles ur
      join public.erp_institutes i on i.id=ur.institute_id
      where i.slug=admission_applications.institute_slug
        and ur.user_id=(select auth.uid()) and ur.is_active
        and ur.role_key in ('super_admin','institute_admin','academic_coordinator','document_officer')
    )
  );
