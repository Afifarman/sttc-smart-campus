# STP Digital Platform — Delivery Blueprint

## Project intent
Extend STTC Smart Campus into a bilingual Skills Training Provider (STP) public website, student portal and institute ERP for a technical and vocational training centre. This blueprint is the source of truth for the three delivery phases.

## Delivery constraints
- Existing repository: `Afifarman/sttc-smart-campus`.
- Free-first implementation; no paid API, gateway, SMS or hosting commitment without approval.
- Work on feature branches and review through pull requests and Vercel Preview.
- Do not merge to `main` or deploy to Production without explicit owner approval.
- Bengali and English content; mobile-first responsive UI.
- Never publish unverified NSDA registration, approval, assessment or outcome claims.
- Never expose NID, birth certificate, bank or CV information publicly.

## Phase 1 — Core Website & Public Portal
1. Home: approved institutional profile, current courses, verified metrics, notices.
2. About: history, infrastructure, governing body, trainers and assessors, verified NSDA documents.
3. Virtual campus: classroom and lab images/video/360 tour.
4. Courses: individual trade details, duration, NSDA level, entry requirements, syllabus and funded-project details.
5. Admission: validated form, private document uploads, acknowledgement slip and application reference.
6. Notices and results: downloadable PDFs and verified assessment result lookup.
7. Gallery and alumni stories: consent-based photo/video and verified outcomes.
8. Feedback/complaints: private submission and staff-only handling.
9. Contact/support: verified address, map, contact form, WhatsApp link and curated bilingual FAQ.

## Phase 2 — Student Portal & Automation
1. Authenticated trainee dashboard and profile.
2. Approval workflow; generated trainee ID and QR-enabled admit card.
3. Public certificate verification with minimal disclosed fields.
4. Trade-scoped CS/CBLM/syllabus library with access controls.
5. Practice MCQ/theory tests and results.
6. Stipend status and bank-detail submission with strict row-level access.
7. Payment integration only after merchant onboarding and provider credentials; verify payment server-side and issue idempotent receipts.
8. Employer accounts, moderated job listings and consent-based CV bank.
9. SMS notifications only after gateway selection, consent and budget approval.

## Phase 3 — Admin ERP
1. Batch, NSDA registration, assessment schedule, assessor and inspection records.
2. Daily attendance, hours and percentage calculations; biometric integration is optional and vendor-dependent.
3. Equipment, tools, consumables, stock movements and printable inspection inventory.
4. Template-driven official letters and TA/DA sheets (PDF).
5. Income/expense ledger, project stipend calculations and Excel/PDF exports.
6. Role-based access: super admin, office staff, trainer, accountant and read-only auditor.
7. Monthly/project analytics, CSV/XLSX export, audit log and automated backup/restore tests.

## Recommended technical foundation
- Next.js App Router + TypeScript (existing stack).
- Supabase Auth, Postgres and private Storage buckets when the project owner provisions the correct project and environment keys.
- Row Level Security on every trainee, application, bank, attendance and finance table.
- Server-side validation, file type/size limits, malware scanning where available, signed private downloads, rate limiting and audit events.
- A single canonical data model shared by public pages, student services and ERP.
- Separate adapters for SMS, payments and biometric devices; provider credentials must remain server-side.
- English/Bengali message dictionaries and accessible language switcher.
- CSV export first; XLSX/PDF generation only after data permissions and templates are verified.

## Core data domains
- institution_profiles, staff_profiles, trainers, assessors, accreditation_documents
- trades, courses, course_batches, projects, course_materials
- admission_applications, application_documents, trainees, guardians
- attendance_sessions, attendance_records, assessment_events, assessment_results
- certificates, certificate_verification_events
- stipend_cases, bank_details (restricted), payment_transactions, receipts
- lab_assets, inventory_movements, consumables
- ledger_accounts, financial_transactions, allowance_sheets, ta_da_claims
- employers, job_posts, trainee_cv_profiles, job_applications
- notices, galleries, feedback_cases, notification_preferences, notification_logs
- roles, permissions, audit_logs, backup_runs

## Security and compliance gates
- Private uploads must not be stored in public buckets.
- Public verification must reveal only approved certificate fields.
- Bank/NID data must be masked in staff views and inaccessible to unrelated roles.
- Payment success must be confirmed from a trusted server-side provider callback/API, never from a browser redirect alone.
- Stipend calculations must be reviewable and approved before export/payment.
- Official letterheads, NSDA marks, registration numbers and government-project logos require supplied, verified assets and permission.
- Backup success is not complete until a restore test is documented.

## Acceptance gates
Each phase requires: lint, typecheck, production build, mobile checks at 360/390/430px, desktop review, keyboard/accessibility review, permission/RLS tests, Preview deployment checks and owner sign-off. Production remains unchanged until explicit approval.
