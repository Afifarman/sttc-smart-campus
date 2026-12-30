# STTC Admin Result Management

## Preview only
- Git branch: feat/admin-result-management
- UI: /erp/results; API: /api/admin/results
- Import: .xlsx and .csv, maximum 5 MB / 5,000 rows
- Neon branch: results-portal-preview
- Admin DB URL: RESULTS_ADMIN_DATABASE_URL, encrypted Vercel Preview env scoped only to feat/admin-result-management
- Public lookup continues to use the read-only DATABASE_URL
- No Production environment variable or database was changed

## Access
Only authenticated Supabase ERP users with an active super_admin or institute_admin assignment may use the UI/API. Every API request rechecks the session and role.

## Workflow
1. Upload a CSV/XLSX template file.
2. Parse and stage rows; import never creates public results.
3. Validate registration, required fields, year, GPA, outcome, in-file duplicates, existing student name and duplicate published result.
4. Any invalid row blocks batch approval; fix the source and re-import.
5. Admin explicitly approves the batch.
6. Admin explicitly publishes. A database function publishes the complete batch atomically and aborts if a duplicate or identity mismatch occurs.
7. Import, approve, reject and publish actions are written to result_audit_log.
8. Public API only returns publication_status=published.

Required: registration_number, full_name, exam_name, exam_year, course_name, outcome. Optional: batch_name, grade, gpa, certificate_number.

Do not upload fabricated/sample records as real results. A trusted STTC institute_admin account and verified official result data are required for live use.
