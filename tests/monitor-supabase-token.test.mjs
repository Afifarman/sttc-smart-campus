import test from "node:test";
import assert from "node:assert/strict";
import { runSupabaseChecks } from "../scripts/supabase-health-check.mjs";

test("normalizes a GitHub secret that already includes Bearer", async () => {
  const authorizationHeaders = [];
  const fetchImpl = async (url, options) => {
    authorizationHeaders.push(options.headers.authorization);
    if (String(url).includes("/health")) {
      return new Response(JSON.stringify([{ name: "db", status: "ACTIVE_HEALTHY" }]), { status: 200 });
    }
    return new Response(JSON.stringify({ lints: [] }), { status: 200 });
  };
  const report = await runSupabaseChecks({
    token: "  Bearer sbp_test_token  ",
    projectRef: "axwbzkneotfyvcnodrbu",
    fetchImpl,
  });
  assert.equal(report.ok, true);
  assert.deepEqual(authorizationHeaders, ["Bearer sbp_test_token", "Bearer sbp_test_token"]);
});

test("rejects whitespace inside a Supabase access token", async () => {
  await assert.rejects(
    () => runSupabaseChecks({
      token: "sbp_test token",
      projectRef: "axwbzkneotfyvcnodrbu",
      fetchImpl: async () => { throw new Error("fetch must not be called"); },
    }),
    /SUPABASE_ACCESS_TOKEN must contain only the Supabase personal access token/,
  );
});
