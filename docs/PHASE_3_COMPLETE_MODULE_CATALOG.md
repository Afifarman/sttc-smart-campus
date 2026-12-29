# Phase 3 ERP — Complete Module Catalogue

**Project:** STTC Smart Campus  
**Institute:** Success Technical Training Center, Rangpur  
**Delivery target:** Feature branch + pull request + Vercel Preview only  
**Production / live database:** No changes authorized or performed

## Scope

This delivery translates the institute's ten requested domains into a searchable bilingual module directory and a complete feature catalogue. It is a UI and requirements foundation, not a claim that operational workflows are already live.

## A. Admin Dashboard & Role Management
- Super Admin Dashboard
- Institute Admin Dashboard
- Department/Section Management
- Role-Based Access Control (RBAC)
- User Permission Management
- Staff Account Management
- Login History
- Activity & Audit Log
- Approval Management

## B. Student & Trainee Management
- Student Registration
- Trainee Profile Management
- Trainee ID Generation
- QR Code Verification
- Batch Enrollment
- Student Status Tracking
- Dropout Management
- Graduate Management
- Student Documents
- Student Search & Filtering

## C. Course, Batch & Trainer Management
- Course Management
- Trade Management
- Batch Creation
- Batch Scheduling
- Trainer Assignment
- Training Calendar
- Course Duration & Hour Tracking
- Batch Transfer
- Course Completion Tracking

## D. NSDA Assessment Management
- Competency-Based Training (CBT)
- Competency-Based Assessment (CBA)
- Assessment Schedule
- Assessment Checklist
- Assessment Marks
- Assessor Information
- Competency Tracking
- Assessment Result
- Pass/Fail Reports
- Reassessment Management

## E. Attendance & Training Hours
- Student Attendance
- Trainer Attendance
- Daily Attendance
- Monthly Attendance
- Class-wise Attendance
- Training Hours Calculation
- Absent/Present/Late Tracking
- Attendance Reports
- Attendance Correction Approval

## F. Lab & Inventory Management
- Computer/Laptop Inventory
- Lab Equipment Management
- Equipment Registration
- Asset ID
- QR Asset Tracking
- Equipment Issue/Return
- Maintenance Records
- Damaged Equipment Reports
- Stock Management
- Inventory History

## G. Accounts & Financial Management
- Admission Fee Records
- Course Fee Management
- Income Management
- Expense Management
- Payment Records
- Voucher Generation
- Daily Cashbook
- Monthly Financial Reports
- Financial Statements

## H. Stipend Management
- Student Stipend Records
- Eligibility Tracking
- Attendance-based Eligibility
- Monthly Stipend Sheet
- Payment Status
- Beneficiary List
- Stipend History
- Exportable Reports

## I. Administrative Document Management
- Official Letterhead Generator
- Office Notice Generator
- Training Certificate Records
- Experience Certificate
- Trainer Appointment Letter
- TA/DA Bill Generator
- Office Order Generator
- Document Numbering
- PDF Print & Download

## J. Reports & Analytics
- Total Student Report
- Course-wise Student Report
- Batch-wise Report
- Trainer Performance
- Attendance Analytics
- NSDA Assessment Analytics
- Inventory Report
- Income & Expense Report
- Stipend Report
- Monthly/Yearly Reports
- Excel/CSV/PDF Export

## Delivery boundary and current status

Implemented in this branch:
- Ten-domain directory with all requested sub-modules.
- Search across module names, descriptions and sub-module names.
- Category filter, expandable details, bilingual labels, responsive layout.
- Preview-only notice and staged implementation roadmap.

Not implemented or activated by this catalogue:
- Real authentication, staff accounts, RBAC enforcement, CRUD or database persistence.
- Supabase schema, RLS policies, storage buckets, audit triggers or production data migration.
- Actual QR verification, attendance capture, NSDA integration, financial posting, stipend disbursement, PDF generation or report exports.
- Real student/staff/financial data.

## Required implementation controls

1. Define roles and a least-privilege permission matrix before building operational routes.
2. Use server-side authorization for every protected action; hiding UI controls is not authorization.
3. Treat finance, stipend, assessment marks, personal documents and audit records as restricted data.
4. Require approval and immutable audit events for sensitive corrections, transfers, financial reversals and destructive actions.
5. Apply Supabase RLS to every exposed table; verify anon/authenticated grants and service-role isolation.
6. Use private storage buckets and short-lived signed URLs for personal documents.
7. Add idempotency, transaction boundaries and append-only history for payment and attendance workflows.
8. Test with synthetic fixtures only in Preview; no production migration or deployment without explicit approval.

## Suggested delivery sequence

1. Identity, roles, permissions, staff accounts, approval and audit foundation.
2. Students, departments, courses, trades, batches and trainers.
3. Attendance and training-hour calculations.
4. CBT/CBA assessment and competency tracking.
5. Lab assets, stock and equipment movement.
6. Accounts, payments, cashbook and stipend eligibility.
7. Document templates, numbering and PDF output.
8. Reports, exports, accessibility, mobile QA, security tests and user acceptance.

## Acceptance criteria for this branch

- Every requested domain and sub-module is visible in the directory.
- Search returns matches from sub-module names as well as headings.
- Category filter works and empty state is readable.
- Details can be opened with keyboard and touch.
- Layout remains usable at narrow mobile widths.
- No live data mutation, database migration, merge or production deployment is part of this work.
