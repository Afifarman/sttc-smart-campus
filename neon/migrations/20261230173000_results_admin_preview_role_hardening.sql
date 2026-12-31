-- Tighten the isolated STTC Results Preview database roles.
-- Apply only to Neon branch results-portal-preview; never Production.
-- The public reader must not read NSDA data. Admin operations do not need hard-delete access.
REVOKE ALL PRIVILEGES ON TABLE
  public.nsda_course_approvals,
  public.nsda_stp_registrations
FROM sttc_results_preview_reader, sttc_results_preview_admin;

-- Public Results API: read-only access to the two public result lookup tables only.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM sttc_results_preview_reader;
GRANT USAGE ON SCHEMA public TO sttc_results_preview_reader;
GRANT SELECT ON public.result_students, public.results TO sttc_results_preview_reader;

-- Admin workflow: stage/review imports, append audit events, and publish result rows.
-- No DELETE permission: audit history and staged batches cannot be erased by the app role.
REVOKE DELETE, UPDATE ON public.result_audit_log FROM sttc_results_preview_admin;
REVOKE DELETE ON public.result_import_batches, public.result_import_rows FROM sttc_results_preview_admin;
GRANT SELECT, INSERT ON public.result_audit_log TO sttc_results_preview_admin;
GRANT SELECT, INSERT, UPDATE ON public.result_import_batches, public.result_import_rows TO sttc_results_preview_admin;
GRANT SELECT, INSERT, UPDATE ON public.result_students, public.results TO sttc_results_preview_admin;
GRANT USAGE, SELECT ON SEQUENCE public.result_audit_log_id_seq TO sttc_results_preview_admin;

-- Keep the private approval/publish entry points available to the admin role only.
REVOKE ALL ON FUNCTION private.approve_result_import_batch(uuid,text,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.publish_result_import_batch(uuid,text,text) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.approve_result_import_batch(uuid,text,text) TO sttc_results_preview_admin;
GRANT EXECUTE ON FUNCTION private.publish_result_import_batch(uuid,text,text) TO sttc_results_preview_admin;
