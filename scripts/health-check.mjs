import { pathToFileURL } from "node:url";

export const DEFAULT_ROUTES = ["/", "/about", "/admission", "/courses", "/contact", "/platform", "/notices", "/student/login"];

export async function probeRoutes({ baseUrl, routes = DEFAULT_ROUTES, fetchImpl = fetch, timeoutMs = 10000 }) {
  const base = new URL(baseUrl);
  if (base.protocol !== "https:" && base.hostname !== "localhost") throw new Error("STTC monitor requires HTTPS (localhost is allowed for tests).");
  const results = await Promise.all(routes.map(async (route) => {
    const url = new URL(route, base);
    try {
      const response = await fetchImpl(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(timeoutMs), headers: { "user-agent": "STTC-Uptime-Monitor/1.0" } });
      return { route, status: response.status, ok: response.status >= 200 && response.status < 400, finalUrl: response.url || url.toString() };
    } catch (error) {
      return { route, status: null, ok: false, error: error instanceof Error ? error.message : "Unknown network error" };
    }
  }));
  return { ok: results.every((result) => result.ok), checkedAt: new Date().toISOString(), results };
}

async function main() {
  const baseUrl = process.env.STTC_MONITOR_BASE_URL || "https://sttc-smart-campus.vercel.app";
  const report = await probeRoutes({ baseUrl });
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : "Health check failed"); process.exitCode = 1; });
}
