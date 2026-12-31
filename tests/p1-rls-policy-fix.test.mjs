import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const admissionRoute = readFileSync(new URL("../src/app/api/admission/route.ts", import.meta.url), "utf8");
const feedbackRoute = readFileSync(new URL("../src/app/api/feedback/route.ts", import.meta.url), "utf8");
const adminResultsRoute = readFileSync(new URL("../src/app/api/admin/results/route.ts", import.meta.url), "utf8");
const migration = readFileSync(
  new URL("../supabase/migrations/20261231130000_fix_erp_rls_tenant_scope.sql", import.meta.url),
  "utf8"
);

test("institute member policy correlates role assignment to the institute row", () => {
  assert.match(migration, /ur\.institute_id\s*=\s*erp_institutes\.id/i);
  assert.doesNotMatch(migration, /ur\.institute_id\s*=\s*ur\.id/i);
});

test("ERP record insert policy correlates role assignment to the target record institute", () => {
  assert.match(migration, /ur\.institute_id\s*=\s*erp_records\.institute_id/i);
  assert.doesNotMatch(migration, /ur\.institute_id\s*=\s*ur\.institute_id/i);
  assert.match(migration, /erp_records\.created_by\s*=\s*\(select auth\.uid\(\)\)/i);
  assert.match(migration, /erp_records\.updated_by\s*=\s*\(select auth\.uid\(\)\)/i);
});

test("policy remains authenticated-only and tenant-scoped", () => {
  assert.match(migration, /for select\s+to authenticated/i);
  assert.match(migration, /for insert\s+to authenticated/i);
  assert.match(migration, /private\.erp_has_record_permission\(/i);
});

test("public intake APIs accept the current publishable key and legacy anon key", () => {
  assert.match(admissionRoute, /NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\s*\?\?\s*process\.env\.NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  assert.match(feedbackRoute, /NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY\s*\?\?\s*process\.env\.NEXT_PUBLIC_SUPABASE_ANON_KEY/);
});

test("admin result APIs fail closed with 503 when Preview admin database is missing", () => {
  assert.match(adminResultsRoute, /getPublicResultsDatabaseConfig\(process\.env\.RESULTS_ADMIN_DATABASE_URL\)/);
  assert.match(adminResultsRoute, /RESULTS_ADMIN_DATABASE_UNAVAILABLE/);
  assert.match(adminResultsRoute, /if\(!sql\)return databaseUnavailable\(\)/);
});
