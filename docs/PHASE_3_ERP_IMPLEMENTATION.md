# Phase 3 — STTC Institute ERP Implementation

## Scope
Build an institute operations ERP for Success Technical Training Center (STTC), Rangpur. This phase is a separate administrative workspace integrated with the existing STTC Smart Campus application. It must not replace Phase 1 public pages or Phase 2 student-facing flows.

## Delivery constraints
- Existing repository: Afifarman/sttc-smart-campus
- Base branch: main; all work on feat/phase-3-institute-erp-foundation and subsequent Phase 3 feature branches.
- Preview-only until explicit owner approval. Never merge to main or deploy production without approval.
- Free-first architecture. Do not introduce paid APIs, paid services, or billing commitments.
- Bilingual Bengali/English UI and responsive support for desktop, iPhone Safari and Android Chrome.
- No real student, staff, financial or assessment data in public preview fixtures.

## Current verified baseline (2026-12-29)
- Repository is Next.js App Router + React + TypeScript.
- Existing public website routes and shared global styles are present.
- Supabase project axwbzkneotfyvcnodrbu is ACTIVE_HEALTHY (PostgreSQL 17).
- The connected project's public schema currently reports zero tables.
- One existing migration is recorded: 20261229074851_restrict_rls_auto_enable_execute_grants.
- No ERP data model or authenticated ERP administration workflow has been verified yet.
- An unrelated open PR #2 reverts the earlier initialization; leave it untouched.

## Phase 3 workstreams
1. Foundation & identity: ERP route shell, shared navigation, locale, error/loading states.
2. Authorization: trusted server-side role resolution, RBAC, permission matrix, MFA policy for privileged roles, session handling.
3. Academic: students/trainees, documents, courses, trades, curriculum, batches, trainer assignments.
4. Training operations: schedules, attendance, training-hour ledger, leave and correction approvals.
5. Assessment: competency units, assessment plans, assessor assignments, evidence, results, reassessment.
6. Resources: labs, assets, inventory movements, issue/return, maintenance.
7. Finance: fee ledger, receipts, expenses, vouchers, cashbook and reconciliation.
8. Stipend: eligibility rules, beneficiary approval, payment register and audit.
9. Administration: document templates, sequence numbers, notices and official letters.
10. Reporting: parameterized reports, CSV/XLSX/PDF exports and audit-friendly summaries.
11. Operations: backup/restore, monitoring, retention, incident handling and UAT.

## Data design principles
- UUID primary keys; timestamptz audit columns; explicit status enums/check constraints.
- Prefer soft-archive for operational records; never hard-delete financial or assessment history through ordinary UI.
- Tenant/institute scoping must be explicit even if only one institute is active today.
- All exposed tables require RLS. Authorization comes from protected app metadata / database membership tables, never user-editable user_metadata.
- UPDATE policies require both USING and WITH CHECK. UPDATE flows also require an appropriate SELECT policy.
- No broad authenticated policies without institute scope and permission checks.
- Use SECURITY INVOKER by default. Any necessary SECURITY DEFINER routine must be in a non-exposed schema, have a fixed search_path, minimal grants and explicit authorization checks.
- Views exposed through PostgREST must use security_invoker where supported.
- Never expose service-role/secret keys to the browser.
- Audit records must be append-only to normal application roles.

## Suggested initial entities
institutes, profiles, roles, permissions, role_permissions, user_role_assignments, students, student_documents, trainers, courses, trades, course_trades, batches, batch_enrollments, trainer_assignments, class_sessions, attendance_records, training_hour_entries, competency_units, assessment_events, assessment_evidence, assessment_results, assets, inventory_movements, fee_accounts, financial_transactions, vouchers, stipend_cases, stipend_payments, document_templates, document_sequences, approval_requests, audit_events.

## Delivery gates
- Gate A: architecture review and migration dry-run.
- Gate B: RLS tests for anonymous, authenticated non-member, staff, scoped manager and auditor.
- Gate C: feature-level CRUD and workflow tests using synthetic fixtures only.
- Gate D: responsive, accessibility, typecheck, lint and production build checks on the feature branch.
- Gate E: Preview acceptance by project owner.
- Production merge/deployment and live database migration require separate explicit approval.

## Current implementation status
- Phase 3 preview dashboard shell and module directory: in progress.
- Database schema: design only; not applied to Supabase.
- Authentication/RBAC: not enabled for ERP yet.
- Real operational data: not connected.
