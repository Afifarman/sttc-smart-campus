import test from "node:test";
import assert from "node:assert/strict";
import { probeRoutes } from "../scripts/health-check.mjs";

test("probeRoutes reports healthy routes", async () => {
  const report = await probeRoutes({ baseUrl: "https://example.com", routes: ["/", "/about"], fetchImpl: async (url) => ({ status: 200, url: String(url) }) });
  assert.equal(report.ok, true);
  assert.deepEqual(report.results.map((item) => item.status), [200, 200]);
});

test("probeRoutes marks server errors and 404s unhealthy", async () => {
  const report = await probeRoutes({ baseUrl: "https://example.com", routes: ["/missing", "/broken"], fetchImpl: async (url) => ({ status: String(url).endsWith("/missing") ? 404 : 503, url: String(url) }) });
  assert.equal(report.ok, false);
  assert.deepEqual(report.results.map((item) => item.ok), [false, false]);
});

test("probeRoutes captures network failures", async () => {
  const report = await probeRoutes({ baseUrl: "https://example.com", routes: ["/ok", "/offline"], fetchImpl: async (url) => {
    if (String(url).endsWith("/offline")) throw new Error("connection refused");
    return { status: 200, url: String(url) };
  } });
  assert.equal(report.ok, false);
  assert.equal(report.results[1].error, "connection refused");
});

test("probeRoutes rejects non-HTTPS production URLs", async () => {
  await assert.rejects(() => probeRoutes({ baseUrl: "http://example.com", routes: [] }), /requires HTTPS/);
});
