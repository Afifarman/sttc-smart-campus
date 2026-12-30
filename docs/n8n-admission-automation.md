# STTC Admission Automation (n8n)

## Flow

1. Applicant submits the public STTC admission form.
2. The Next.js API validates the fields and stores the application in the public.admission_applications table.
3. After a successful database insert, the API sends a minimal event to the n8n webhook over HTTPS.
4. n8n validates the application ID and prepares:
   - an internal notification to sttc.rangpuroffice@gmail.com;
   - an applicant receipt email when the applicant supplied an email address.
5. The applicant receipt explicitly says that submission is not an admission decision.

## Import and configure n8n

1. Import n8n/sttc-admission-notifications.workflow.json into the intended n8n workspace.
2. Keep the workflow inactive while configuring it.
3. Open Admission Webhook and create/select a Header Auth credential:
   - Header name: x-sttc-admission-secret
   - Header value: generate a long random secret in a password manager.
4. Open Send Admission Notifications and select the SMTP credential for the institute's verified sender address. Replace REPLACE_WITH_VERIFIED_STTC_SENDER_EMAIL with that verified sender address.
5. Save the workflow. Copy the Production webhook URL only after the workflow is configured; do not activate it until Preview testing is complete.

## Preview environment variables

Configure these only in the Vercel Preview environment:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- N8N_ADMISSION_WEBHOOK_URL — n8n Production webhook URL for the configured workflow (use the test URL only during manual n8n tests).
- N8N_ADMISSION_WEBHOOK_SECRET — same random value as the n8n Header Auth credential.

Never commit credentials or put them in client-side variables. Never use the Supabase service-role key for public admission intake.

## Database

The migration supabase/migrations/20261229170000_admission_intake.sql creates the intake table and RLS:
- anonymous visitors can insert a valid application only;
- anonymous visitors cannot read, update, or delete applications;
- only active STTC super admins, institute admins, academic coordinators, and document officers can read applications;
- no hard-delete policy is granted.

Apply the migration to a dedicated development/Preview Supabase project first. It has not been applied by this feature branch.

## Important operating notes

- The webhook is dispatched only after the database insert succeeds.
- If n8n is not configured or returns an error, the application remains saved and the API reports the notification status. Reconcile these cases from the application list and n8n execution history.
- This workflow sends email only. SMS/WhatsApp and document uploads are intentionally excluded until approved provider accounts and private storage are configured.
- The workflow is imported inactive. Do not activate it or connect it to Production before approval.
