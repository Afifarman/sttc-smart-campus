import test from "node:test";
import assert from "node:assert/strict";
import { runSupabaseChecks } from "../scripts/supabase-health-check.mjs";

function response(data) {
  return { ok: true, status: 200, json: async () => data, text: async () => "" };
}

test("Supabase checks pass for healthy database and no RLS findings", async () => {
  const fetchImpl = async (url) => String(url).includes("/health")
    ? response([{ name: "db", status: "ACTIVE_HEALTHY", healthy: true }])
    : response({ lints: [] });
  const report = await runSupabaseChecks({ token: "test-token", fetchImpl });
  assert.equal(report.ok, true);
  assert.equal(report.database.healthy, true);
  assert.equal(report.rlsSecurity.findings.length, 0);
});

test("Supabase checks fail when database is unhealthy", async () => {
  const fetchImpl = async (url) => String(url).includes("/health")
    ? response([{ name: "db", status: "UNHEALTHY", healthy: false, error: "database unavailable" }])
    : response({ lints: [] });
  const report = await runSupabaseChecks({ token: "test-token", fetchImpl });
  assert.equal(report.ok, false);
  assert.equal(report.database.healthy, false);
});

test("Supabase checks fail on RLS/security ERROR findings", async () => {
  const fetchImpl = async (url) => String(url).includes("/health")
    ? response([{ name: "db", status: "ACTIVE_HEALTHY", healthy: true }])
    : response({ lints: [
      { name: "rls_disabled_in_public", title: "RLS disabled", level: "ERROR", categories: ["SECURITY"], description: "RLS is disabled", remediation: "Enable RLS" },
      { name: "unindexed_foreign_keys", title: "Index missing", level: "WARN", categories: ["PERFORMANCE"], description: "Missing index", remediation: "Add index" },
    ] });
  const report = await runSupabaseChecks({ token: "test-token", fetchImpl });
  assert.equal(report.ok, false);
  assert.equal(report.rlsSecurity.errorCount, 1);
  assert.equal(report.rlsSecurity.findings[0].name, "rls_disabled_in_public");
});

test("Supabase checks also alert on security WARN findings", async () => {
  const fetchImpl = async (url) => String(url).includes("/health")
    ? response([{ name: "db", status: "ACTIVE_HEALTHY", healthy: true }])
    : response({ lints: [{ name: "rls_enabled_no_policy", title: "No policy", level: "WARN", categories: ["SECURITY"], description: "Review policy", remediation: "Review intended access" }] });
  const report = await runSupabaseChecks({ token: "test-token", fetchImpl });
  assert.equal(report.ok, false);
  assert.equal(report.rlsSecurity.warningCount, 1);
});

test("Supabase checks reject missing credentials and invalid project refs", async () => {
  await assert.rejects(() => runSupabaseChecks({ token: "" }), /Missing SUPABASE_ACCESS_TOKEN/);
  await assert.rejects(() => runSupabaseChecks({ token: "test-token", projectRef: "wrong" }), /20-character project ref/);
});

test("Supabase checks surface Management API failures", async () => {
  const fetchImpl = async () => ({ ok: false, status: 403, text: async () => "insufficient scope" });
  await assert.rejects(() => runSupabaseChecks({ token: "test-token", fetchImpl }), /HTTP 403/);
});
