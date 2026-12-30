# STTC NSDA Management Module — Schema Audit

Date: 2026-12-30
Repository: https://github.com/Afifarman/sttc-smart-campus
Audit branch: feat/nsda-management-module
Supabase project: sttc-smart-campus (ref: axwbzkneotfyvcnodrbu)

## Scope and safety
- Read-only inspection of the existing Supabase schema, migration history, RLS policies, and current ERP application code.
- No SQL was applied to the Supabase project.
- No Production or main-branch changes were made.
- The GitHub feature branch is based on main and initially contains no changes.

## Existing public schema
The following tables were found:
- erp_institutes (1 row; RLS enabled)
- erp_roles (12 rows; RLS enabled)
- erp_user_roles (0 rows; RLS enabled)
- erp_role_permissions (120 rows; RLS enabled)
- erp_records (0 rows; RLS enabled)
- erp_audit_events (0 rows; RLS enabled)
- admission_applications (0 rows; RLS enabled)

The schema currently provides a generic ERP record foundation and public admission intake. There are no dedicated normalized tables yet for NSDA provider approvals, course approvals, competency units, trainer qualifications, batches/enrollments, attendance sessions, practical logs, assessment events/results, certificates, graduate follow-up, or compliance inspections.

## Findings

### Critical — Existing RLS policy predicates need correction
1. Policy `erp institute member read` compares `ur.institute_id = ur.id`. This compares a membership's institute foreign key to the membership row's own primary key, rather than correlating the membership to the outer `erp_institutes.id`. This prevents correct institute membership visibility.
2. Policy `erp records scoped create` contains `ur.institute_id = ur.institute_id` in the optional cross-user assignment check. This is a tautology, so that check does not verify that the admin role belongs to the same institute as the record. The main `private.erp_has_record_permission(...)` predicate separately checks the target institute and module permission, but the assignment override still needs to be narrowed to the target institute.

The helper `private.erp_has_record_permission(...)` is `SECURITY DEFINER` and has a fixed `search_path` (`pg_catalog, public`), which is a positive control. It should still receive an execution-grant review and tests. Replace the affected policies only in an isolated Supabase Preview branch. Do not patch the live project as part of this work.

### High — ERP role provisioning is not complete
- `erp_user_roles` currently contains zero rows.
- The ERP UI requires an active role assignment before staff can access the workspace.
- Role definitions and permission matrix exist, but there is no active assignment to authorize real staff workflows. Do not create a privileged user assignment without an explicit, verified administrator-provisioning process.

### High — Migration history drift
Remote Supabase migration history contains:
- 20261229074851 / restrict_rls_auto_enable_execute_grants
- 20261230053823 / phase3_erp_crud
- 20261230053909 / admission_intake
- 20261230053946 / database_performance_hardening
- 20261230073933 / public_sttc_notice_board

The repository currently contains differently versioned files:
- 20261229150000_phase3_erp_crud.sql
- 20261229170000_admission_intake.sql
- 20261230100000_database_performance_hardening.sql
- 20261230133000_public_notice_board.sql

The remote history includes a migration not present in the repository listing, and the repository filenames do not match the remote migration versions. Do not run `migration repair`, push, or apply migrations until the exact SQL contents and intended history are reconciled.

### High — Preview environment isolation required
The branch-specific Vercel Preview variables were initially configured to point at the existing STTC Supabase project. That would allow Preview code to touch the live database. The values have been changed to non-routable placeholders pending creation of a separate Supabase development branch. Do not deploy an app build that expects working database access until an isolated database branch and branch-only credentials are configured.

### Medium — Current ERP app uses generic records
- `erp/[module]` renders generic JSON payload CRUD.
- `nsda` currently stores assessment-like generic records rather than normalized NSDA entities.
- Current forms are not yet linked by relational foreign keys to dedicated course, trainee, trainer, batch, or assessment records.
- Login/workspace/module readiness checks require `NEXT_PUBLIC_SUPABASE_ANON_KEY`, while the shared server client accepts `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or the legacy anon key. Align these checks before Preview testing.

## Approved course scope supplied by STTC
1. Computer Operation
2. Electrical Installation and Maintenance
3. Web Design
4. Tailoring and Dress Making
5. Plumbing
6. Food and Beverage Service

Course codes, qualification levels, approval references, competency unit codes, and validity dates must be populated from the actual NSDA approval documents. Do not invent official identifiers or curriculum content.

## Recommended implementation sequence
1. Obtain an isolated Supabase development branch and Preview-only credentials.
2. Reconcile migration history without modifying the live project's schema history.
3. Correct RLS predicates in the isolated database and add tests for cross-institute isolation.
4. Add normalized NSDA tables for provider/course approvals, units, trainees/enrollments, trainers/assessors, sessions/attendance/practical logs, assessment events/results, certificates, graduate follow-up, documents, and audit history.
5. Integrate existing institute, role, admission, course, and batch records rather than duplicating them.
6. Build the NSDA dashboard and workflows for the six approved courses.
7. Run migration, RLS, CRUD, typecheck, lint, build, and responsive UI tests in Preview.
8. Open a PR for review. No merge to main or Production deployment without explicit approval.

## Explicit non-goals
- No live Supabase schema/policy changes.
- No Production or main-branch deployment.
- No fabricated NSDA API integration or automatic official submission.
- No generated approval numbers, course codes, qualification levels, or certificate numbers.
- No privileged role assignment or real trainee data seeding.
