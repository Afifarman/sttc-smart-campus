# Phase 3 Operational CRUD — Feature Branch

## Delivered application layer
- Staff email/password sign-in at `/erp/login`; public sign-up is intentionally disabled.
- Role-gated workspace at `/erp/workspace`.
- Ten operational register modules: admin, students, courses, NSDA assessment, attendance, inventory, finance, stipend, documents and reports.
- Shared create/read/update/archive workflows with server-side validation.
- Supabase SSR session cookies; all data calls use the publishable/anon key plus the signed-in user's session. No service-role key is used.
- Soft-delete is used instead of hard deletion; database trigger writes before/after audit snapshots.
- RLS checks institute membership, module permission, and row scope on every record query and mutation. Department Head / Academic Coordinator are restricted to their assigned department; Trainer, Assessor, Accounts, Stipend, Inventory, Document Officer and Auditor rows are restricted to records assigned to that user; Trainees can read only student records linked to their Auth user ID.

## Required Preview setup (not performed)
1. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Preview only.
2. Apply `supabase/migrations/20261229150000_phase3_erp_crud.sql` to the STTC Supabase project only after explicit owner approval. The migration has not been applied by this PR.
3. Create a trusted staff user in Supabase Auth; public self-registration is not provided.
4. Assign the first institute administrator by running the commented bootstrap SQL with that user's Auth UUID. Keep this operation limited to the institute owner.
5. Create further staff users and assign least-privilege roles; verify every role with synthetic data.

## Ten CRUD domains and limitations
- Admin: administrative/approval register; not self-service identity or role provisioning.
- Students: trainee register; not yet linked to Phase 2 student login or private document storage.
- Courses: course/trade/batch/trainer register; scheduling and enrolment rules are not yet automated.
- NSDA: assessment record register; no external NSDA API submission or official assessor verification.
- Attendance: attendance register; no biometric/device capture or locked-period approval workflow.
- Inventory: asset register; no hardware QR scanner integration or purchase accounting.
- Finance: transaction/voucher register only; no payment gateway, bank integration, ledger posting or reconciliation.
- Stipend: eligibility/payment-status register only; no bank/mobile financial payout.
- Documents: document metadata register; no generated signed PDF or official certificate issuance.
- Reports: report definitions/requests register; live aggregation and file exports are not enabled.

## Security notes
- Roles are seeded with least-privilege module permissions and enforced with row-level department / assigned-user / trainee identity scope.
- Department-scoped role assignments carry `department_id`; record scope columns are immutable after creation.
- Student records may be linked to an Auth account through the optional `auth_user_id` field. A linked Auth user can read only that trainee's active student record; staff must verify the UUID before linking.
- The database migration's trigger dollar-quoting defect is corrected in the RLS hardening branch.
- Hard DELETE is denied; archive uses UPDATE and creates an immutable audit event.
- Role assignment and first-admin bootstrap are intentionally outside public CRUD.
- Finance, stipend, NSDA and attendance remain restricted by role policies.
- Use synthetic Preview records only. No real personal or financial data in Preview.
- The current Supabase project has no `public` ERP tables and zero Auth users, so live database role impersonation has not yet been run. The Node regression suite checks migration/policy invariants; real JWT role tests require applying the migration to a disposable Supabase development branch and provisioning synthetic Auth users there.
- Trainer/assessor assignment is record-owner scoped in this generic register; batch-level assignment enforcement requires the future batch/assessment relationship tables and is not claimed by this migration.

## Not done
No Supabase migration, Auth user provisioning, live data mutation, merge, main-branch update or Production deployment was performed. CI and Preview must pass before owner acceptance.
