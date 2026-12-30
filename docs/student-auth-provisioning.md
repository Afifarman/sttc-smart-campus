# STTC student account provisioning

The Student Portal accepts **Trainee ID + password**. The Trainee ID is converted server-side to a non-deliverable Supabase Auth email:

`sttc-2026-0001@students.sttc.invalid`

The browser never receives the generated email or any service-role credential. Public self-registration is not part of this workflow.

## Required administrator provisioning

For each verified and approved trainee, an authorized institute administrator must:

1. Create a Supabase Auth user using the generated email and a temporary password.
2. Set **email confirmed** during provisioning; the `.invalid` address cannot receive mail.
3. Set the Auth user's **app_metadata** field `trainee_id` to the exact issued ID, for example `STTC-2026-0001`. Use app_metadata, not user_metadata; users must not be able to edit their identity claim.
4. Assign the Auth user's UUID the `trainee` role in `public.erp_user_roles` for the STTC institute.
5. Create/link exactly one active `students` ERP record with `subject_user_id` equal to that Auth user's UUID. Put the verified profile values in the payload keys `full_name`, `trainee_id`, `course`, `batch`, and `phone`.
6. Give the temporary password to the verified trainee through an appropriate private channel and require a password change at first sign-in (first-login password-change enforcement is a follow-up item; do not reuse a shared default password).

## Important controls

- Do not create Auth users or assign roles without separate institute-owner approval and identity verification.
- Never place the Supabase service-role key in browser code, NEXT_PUBLIC environment variables, Git, issue comments, or chat.
- Keep Supabase public signup disabled unless a separately reviewed enrollment workflow is introduced.
- Password reset cannot be sent to the reserved `.invalid` address. Until a verified recovery channel is implemented, password reset must be handled by an authorized administrator after identity verification.
- A successful Auth login alone is not enough: dashboard access also requires an active `trainee` role and an RLS-visible student record linked to the same Auth UUID.
- Student admit cards appear only when an approved/active NSDA assessment record is linked to the same Auth UUID. No sample QR code or placeholder card is treated as valid.

## Preview verification checklist

1. Provision one synthetic test trainee only after explicit approval.
2. Verify correct Trainee ID + password reaches the dashboard.
3. Verify wrong password and unknown Trainee ID return the same generic error.
4. Verify a valid Auth user without a trainee role cannot read student data.
5. Verify a trainee cannot read another trainee's profile or assessment.
6. Verify logout clears the session and protected pages redirect to login.
7. Verify mobile Safari and Android browser layouts.
