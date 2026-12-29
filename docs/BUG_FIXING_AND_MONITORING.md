# STTC Bug-Fixing and Monitoring Automation

## Safety boundary
- Monitoring is read-only: it sends HTTP GET requests to public website routes.
- A failed check opens or comments on one deduplicated GitHub issue.
- The workflow does not change source code, Supabase schema/data, secrets, deployments, or production configuration.
- Bug fixes must be made on a feature branch, validated by CI and a Vercel Preview, and submitted as a PR.
- Production merge/deployment requires explicit owner approval.

## Website uptime monitor
GitHub Actions runs every 15 minutes and supports manual runs. It checks: `/`, `/about`, `/admission`, `/courses`, `/contact`, `/platform`, `/notices`, and `/student/login`.

A successful response is HTTP 2xx or 3xx after redirects. HTTP 4xx/5xx, timeouts, and network failures fail the run. Default target: `https://sttc-smart-campus.vercel.app`.

To monitor a different canonical deployment, add the GitHub Actions repository variable `STTC_MONITOR_BASE_URL` with an HTTPS origin. Do not put credentials or tokens in this variable.

## Incident workflow
1. Open GitHub Actions → **STTC Website Monitoring** → inspect the failed **Probe public routes** log.
2. The workflow creates one open `[monitor]` issue, or comments on the existing open incident to avoid duplicate issue spam.
3. Reproduce the problem on a feature branch.
4. Add a regression test, implement the smallest safe fix, and run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`.
5. Open a PR. Verify GitHub Checks and Vercel Preview before requesting approval.
6. Do not merge or deploy to Production without explicit approval.

## Limits
This first version monitors public HTTP availability only. It does not yet inspect authenticated ERP workflows, database health, Supabase RLS, browser console errors, or private APIs. It intentionally does not attempt autonomous code repair: an alert is evidence to investigate, not authority to edit or deploy software.
