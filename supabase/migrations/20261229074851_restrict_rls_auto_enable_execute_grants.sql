-- Historical migration already applied to the linked Supabase project.
-- Keep this exact version locally so Supabase CLI can reconcile remote history.
REVOKE EXECUTE
ON FUNCTION public.rls_auto_enable()
FROM PUBLIC, anon, authenticated, service_role;
