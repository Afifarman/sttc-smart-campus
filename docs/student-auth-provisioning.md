# STTC student account provisioning

The Student Portal accepts **registered email + password**. Students sign in with the email address verified and recorded during admission. The application does not transform a Trainee ID into an artificial email address.

## Required administrator provisioning

For each verified and approved trainee, an authorized institute administrator must:

1. Create a Supabase Auth user using the student's real, verified, registered email address and a unique temporary password.
2. Confirm the email only after the institute has verified ownership through its approved enrollment process.
3. Set the Auth user's **app_metadata** field `trainee_id` to the exact issued ID, for example `STTC-2026-0001`. Use app_metadata, not user_metadata; users must not be able to edit their identity claim.
4. Assign the Auth user's UUID the `trainee` role in `public.erp_user_roles` for the STTC institute.
5. Create/link exactly one active `students` ERP record with `subject_user_id` equal to that Auth user's UUID. Put the verified profile values in the payload keys `full_name`, `trainee_id`, `course`, `batch`, and `phone`.
6. Give the temporary password to the verified trainee through an appropriate private channel and require a password change at first sign-in (first-login password-change enforcement is a follow-up item; do not reuse a shared default password).

## Important controls

- Do not create Auth users or assign roles without separate institute-owner approval and identity verification.
- Never place the Supabase service-role key in browser code, NEXT_PUBLIC environment variables, Git, issue comments, or chat.
- Keep Supabase public signup disabled unless a separately reviewed enrollment workflow is introduced.
- Password recovery must use a verified email address and a separately reviewed reset flow. Do not expose whether an email address belongs to an account in public-facing error messages.
- A successful Auth login alone is not enough: dashboard access also requires an active `trainee` role and an RLS-visible student record linked to the same Auth UUID.
- The authenticated user's Trainee ID is read from administrator-controlled `app_metadata`; it is not used as the login credential.
- Student admit cards appear only when an approved/active NSDA assessment record is linked to the same Auth UUID. No sample QR code or placeholder card is treated as valid.

## Preview verification checklist

1. Provision one synthetic test trainee only after explicit approval, using a controlled test email address.
2. Verify correct registered email + password reaches the dashboard.
3. Verify wrong password and unknown email return the same generic error.
4. Verify a valid Auth user without a trainee role cannot read student data.
5. Verify a trainee cannot read another trainee's profile or assessment.
6. Verify logout clears the session and protected pages redirect to login.
7. Verify mobile Safari and Android browser layouts.
