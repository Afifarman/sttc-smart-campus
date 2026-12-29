# Phase 3 ERP — Security & Permission Design (Planning)

This document is a design baseline, not an applied database policy.

## Security principles
- Deny by default; least privilege; server-side authorization on every mutation.
- Separate institute tenancy and department scope in every data access path.
- No client-side secret keys. Supabase service-role credentials must never reach the browser.
- Keep personal documents in private storage with time-limited access.
- Log sensitive reads where justified and all privileged mutations.
- Use synthetic data in Preview.

## Proposed roles
| Role | Scope | Intended access |
|---|---|---|
| Platform Super Admin | Platform-wide | Institute provisioning and platform governance |
| Institute Admin | One institute | Institute configuration and delegated administration |
| Department Head | Assigned department | Department staff, batches and approved reports |
| Academic Coordinator | Academic scope | Courses, batches, enrolment and schedules |
| Trainer | Assigned batches | Own schedule, attendance and training records |
| Assessor | Assigned assessment | Assessment checklist, marks and competency outcomes |
| Accounts Officer | Finance scope | Fees, receipts, expenses and cashbook |
| Stipend Officer | Stipend scope | Eligibility review and stipend registers |
| Inventory Officer | Asset scope | Asset register, issue/return and maintenance |
| Document Officer | Document scope | Draft and issue permitted templates |
| Auditor | Read-only scoped | Audit and approved reports |
| Trainee | Own record | Own profile, schedule, attendance and permitted documents |

## Sensitive-action approval
- Attendance correction after period close.
- Batch transfer, dropout/graduate status changes.
- Assessment mark changes and reassessment decisions.
- Payment reversal, expense approval and stipend beneficiary changes.
- Asset write-off and stock adjustment.
- Official certificate/letter issuance and document-number voiding.
- Role and permission changes.

Approval records should capture requester, reviewer, action, target, before/after summary, reason, timestamps, status, and a one-time action token. Reject expired, replayed, cross-user and cross-tenant approvals.

## Data-domain classification
- Public: published course descriptions and public notices.
- Internal: schedules, staff directory fields intended for staff.
- Confidential: trainee profiles, attendance, assessment and documents.
- Restricted: financial records, stipend bank/mobile payout details, credentials, security logs.

## Required database controls before operational activation
- Define institute_id and department_id ownership model and foreign keys.
- Enable RLS on every exposed table and write positive/negative policy tests.
- Review table grants, function EXECUTE grants, SECURITY DEFINER functions and search_path.
- Add immutable audit events for privileged operations.
- Verify storage object policies independently from table policies.
- Use transactions and idempotency keys for payments and other retryable operations.
- Never use a client-supplied role or institute identifier as an authorization source.

## Explicit non-goals for this UI branch
No schema migration, RLS change, user creation, data import, live integration, production deployment or merge.
