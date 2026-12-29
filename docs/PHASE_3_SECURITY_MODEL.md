# Phase 3 — Security & Permission Model

## Roles (initial proposal)
- super_admin: institute-wide configuration and role administration
- institute_admin: institute operations, excluding platform ownership
- accounts_officer: finance records and receipts; no role administration
- training_coordinator: courses, trades, batches, schedules and enrollment
- trainer: assigned cohorts, sessions and attendance entry
- assessment_officer: assessment scheduling, evidence and result entry
- store_manager: assets, stock and issue/return workflows
- stipend_officer: stipend eligibility and payment register
- auditor: read-only approved reports and audit history
- viewer: explicitly granted read-only pages

## Permission model
Use resource/action permissions (e.g. students.read, students.create, attendance.correct, assessment.publish, finance.voucher.approve, users.roles.assign). Role assignment is scoped to an institute. A role name alone must never authorize cross-institute access.

## Approval boundaries
Require a second authorized approver for:
- attendance corrections after a reporting period is locked
- assessment result publication and post-publication changes
- finance voucher approval, voiding and reconciliation
- stipend beneficiary/payment approval
- user role escalation and privileged account changes
- archive/restore actions for protected records

Hard deletion of financial, assessment and audit records is not a normal workflow. Use void/reversal or archival with reason and approval.

## RLS baseline
- RLS enabled on every exposed table.
- Institute membership and active role checked from protected database tables.
- auth.uid() used to identify the signed-in principal.
- No authorization decisions based on raw_user_meta_data / user_metadata.
- SELECT, INSERT, UPDATE and DELETE policies are explicitly separated.
- UPDATE policies include USING and WITH CHECK.
- Deny anonymous access to all ERP records.
- No service-role key in browser bundles.
- No broad grants or default PUBLIC EXECUTE on privileged functions.

## Audit event minimum
Record actor, institute, action, resource type, resource id, timestamp, request/correlation id, reason, approval reference and safe before/after diff. Never store passwords, access tokens or secret keys in audit payloads.

## Verification matrix
Test anonymous, signed-in non-member, read-only auditor, scoped staff, cross-institute staff, approver and super admin. Include negative tests for guessed IDs, role escalation, forged user metadata, replayed approvals and unauthorized exports.
