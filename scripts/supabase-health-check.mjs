import { pathToFileURL } from "node:url";

const API_BASE = "https://api.supabase.com";
const DEFAULT_PROJECT_REF = "axwbzkneotfyvcnodrbu";

async function requestJson(url, token, fetchImpl) {
  // GitHub Secrets are sometimes saved with the "Bearer " prefix. The
  // Management API expects the prefix exactly once, so normalize it here.
  const accessToken = String(token || "").trim().replace(/^Bearer\\s+/i, "");
  if (!accessToken || /\\s/.test(accessToken)) {
    throw new Error("SUPABASE_ACCESS_TOKEN must contain only the Supabase personal access token (without extra whitespace).");
  }
  const response = await fetchImpl(url, {
    method: "GET",
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: "application/json",
      "user-agent": "STTC-Supabase-Monitor/1.0",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`Supabase Management API returned HTTP ${response.status}: ${detail}`);
  }
  return response.json();
}

export async function runSupabaseChecks({
  token,
  projectRef = DEFAULT_PROJECT_REF,
  fetchImpl = fetch,
}) {
  if (!token) throw new Error("Missing SUPABASE_ACCESS_TOKEN GitHub Actions secret.");
  if (!/^[a-z0-9]{20}$/.test(projectRef)) throw new Error("SUPABASE_PROJECT_REF must be a 20-character project ref.");

  const healthUrl = new URL(`/v1/projects/${projectRef}/health`, API_BASE);
  healthUrl.searchParams.set("services", "db");
  healthUrl.searchParams.set("timeout_ms", "10000");
  // Supabase documents the Security Advisor endpoint as experimental.
  const securityUrl = new URL(`/v1/projects/${projectRef}/advisors/security`, API_BASE);

  const [services, security] = await Promise.all([
    requestJson(healthUrl, token, fetchImpl),
    requestJson(securityUrl, token, fetchImpl),
  ]);

  const dbService = Array.isArray(services)
    ? services.find((service) => service.name === "db")
    : null;
  if (!dbService) throw new Error("Supabase health response did not include the db service.");

  const allLints = Array.isArray(security?.lints) ? security.lints : [];
  const securityFindings = allLints.filter((lint) =>
    Array.isArray(lint.categories) && lint.categories.includes("SECURITY")
  );
  const report = {
    checkedAt: new Date().toISOString(),
    projectRef,
    database: {
      name: dbService.name,
      status: dbService.status,
      healthy: dbService.status === "ACTIVE_HEALTHY",
      error: dbService.error || null,
    },
    rlsSecurity: {
      findings: securityFindings.map((lint) => ({
        name: lint.name,
        title: lint.title,
        level: lint.level,
        description: lint.description,
        remediation: lint.remediation,
        metadata: lint.metadata || {},
      })),
      errorCount: securityFindings.filter((lint) => lint.level === "ERROR").length,
      warningCount: securityFindings.filter((lint) => lint.level === "WARN").length,
    },
  };
  // Alert on WARN and ERROR: every security finding needs human review.
  report.ok = report.database.healthy && report.rlsSecurity.findings.length === 0;
  return report;
}

async function main() {
  const report = await runSupabaseChecks({
    token: process.env.SUPABASE_ACCESS_TOKEN,
    projectRef: process.env.SUPABASE_PROJECT_REF || DEFAULT_PROJECT_REF,
  });
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Supabase health check failed");
    process.exitCode = 1;
  });
}
