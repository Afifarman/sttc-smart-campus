# STTC Bug-Fixing and Monitoring Automation

## Safety boundary

- Public website checks use read-only HTTP GET requests.
- Supabase monitoring uses read-only Supabase Management API GET requests.
- Failed checks create or update one deduplicated GitHub incident issue.
- No automated code edits, SQL writes, migrations, RLS policy changes, database data changes, secret changes, or Production deployments are performed.
- Fixes are made on a feature branch, reviewed, tested, and verified on a Vercel Preview. Production merge/deployment requires explicit owner approval.

## Website uptime monitor

GitHub Actions runs every 15 minutes and supports manual runs. It checks the configured public website routes in `scripts/health-check.mjs`. Set the optional repository variable `STTC_MONITOR_BASE_URL` to the canonical HTTPS origin.

## Supabase database and RLS monitor

The **STTC Supabase Database and RLS Monitoring** workflow is scheduled every 15 minutes (offset from the website monitor) and supports manual runs.

It targets the STTC project ref `axwbzkneotfyvcnodrbu` by default. Override with repository variable `SUPABASE_PROJECT_REF` only when intentionally changing the monitored project.

### Required GitHub Actions secret

Create repository secret `SUPABASE_ACCESS_TOKEN` containing a Supabase Personal Access Token or fine-grained access token with only the permissions needed by these read-only endpoints:

- `project_admin_read` for `GET /v1/projects/{ref}/health?services=db`
- `advisors_read` for `GET /v1/projects/{ref}/advisors/security`

The Security Advisor endpoint is documented by Supabase as experimental and may change. The monitor fails visibly if the API is unavailable, the token lacks permission, or the response does not contain the expected database service. Never put the token in repository variables, source code, or issue text.

### Checks and alert rules

- Database service must report `ACTIVE_HEALTHY`.
- Security Advisor findings in the `SECURITY` category are collected, including RLS-related findings such as RLS disabled in exposed schemas, permissive policies, policies referencing user metadata, and security-definer exposure.
- Any `ERROR` or `WARN` security finding fails the run and opens/updates an incident for human review.
- A single open incident is updated rather than creating duplicate issues.

Supabase's Health and Security Advisors are platform checks. Some findings may be intentional for the application's access model and must be reviewed before making changes.

## Incident-to-fix workflow

1. Open GitHub Actions and inspect the failing route or Supabase advisor output.
2. Reproduce the issue on a dedicated feature branch.
3. Add a regression test and implement the smallest safe fix.
4. Run project CI, lint, typecheck, tests, and build.
5. Verify GitHub Checks and Vercel Preview.
6. Request review. Do not merge or deploy to Production without explicit approval.

## Current limitations

This monitor does not run arbitrary SQL, inspect private application workflows, or prove every table's intended row-level access behavior. Security Advisor findings are a useful automated signal, not a substitute for reviewing the actual schema, grants, policies, and user access model.

GitHub scheduled workflows execute from the repository's default branch. While this change is on a feature branch, use `workflow_dispatch` to test it; recurring scheduled runs begin only after an approved merge to the default branch.
