import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../neon/migrations/20261230190000_results_p0_security_hardening.sql", import.meta.url), "utf8");
const adminRoute = readFileSync(new URL("../src/app/api/admin/results/route.ts", import.meta.url), "utf8");
const publicRoute = readFileSync(new URL("../src/app/api/public/results/search/route.ts", import.meta.url), "utf8");

test("public reader is limited to the published-only view", () => {
  assert.match(migration, /CREATE OR REPLACE VIEW public\.published_results_public[\s\S]*?publication_status = 'published'[\s\S]*?published_at IS NOT NULL/i);
  assert.match(migration, /REVOKE ALL PRIVILEGES ON TABLE[\s\S]*?FROM PUBLIC, sttc_results_preview_reader/i);
  assert.match(migration, /GRANT SELECT ON public\.published_results_public TO sttc_results_preview_reader/i);
  assert.match(publicRoute, /FROM public\.published_results_public/i);
  assert.doesNotMatch(publicRoute, /FROM public\.results\s+AS/i);
});

test("Preview Admin cannot directly mutate result, staging or audit tables", () => {
  assert.match(migration, /REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER[\s\S]*?public\.result_audit_log[\s\S]*?FROM sttc_results_preview_admin/i);
  assert.match(migration, /ALTER FUNCTION private\.approve_result_import_batch\(uuid,text,text\)\s+SECURITY DEFINER/i);
  assert.match(migration, /ALTER FUNCTION private\.publish_result_import_batch\(uuid,text,text\)\s+SECURITY DEFINER/i);
  assert.match(adminRoute, /private\.stage_result_import_batch/);
  assert.match(adminRoute, /private\.reject_result_import_batch/);
  assert.doesNotMatch(adminRoute, /INSERT INTO public\.result_(?:students|results|import_batches|import_rows|audit_log)/i);
  assert.doesNotMatch(adminRoute, /UPDATE public\.result_(?:import_batches|import_rows|students|results)/i);
});

test("workflow functions reject caller-selected privileged staging states", () => {
  assert.match(migration, /x\.status NOT IN \('pending_review', 'invalid'\)/i);
  assert.match(migration, /x\.status = 'pending_review' AND jsonb_array_length\(x\.validation_errors\) <> 0/i);
  assert.match(migration, /x\.status = 'invalid' AND jsonb_array_length\(x\.validation_errors\) = 0/i);
  assert.match(migration, /x\.outcome NOT IN \('PASS', 'FAIL'\)/i);
  assert.match(migration, /'review_required', total_count, valid_count, invalid_count/i);
  assert.match(migration, /CREATE OR REPLACE FUNCTION private\.reject_result_import_batch/i);
  assert.match(migration, /batch_status NOT IN \('review_required', 'approved'\)/i);
});
