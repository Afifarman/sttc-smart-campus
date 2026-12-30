# STTC Online Result Portal

## Preview implementation

- Frontend: /results
- Search API: POST /api/public/results/search
- Supported search key: exact Registration Number + Examination Year
- Database: isolated Neon branch results-portal-preview
- Runtime credential: DATABASE_URL, configured only for Vercel Preview branch feat/results-portal-search
- Database role: sttc_results_preview_reader (read-only)
- Tables: result_students, results

## Publication and privacy rules

- The public endpoint returns only rows with publication_status = published and non-null published_at.
- Draft and unpublished records are indistinguishable from nonexistent records in public responses.
- Only public result fields are selected; no NID, date of birth, address, phone, or private documents are queried.
- This module is for STTC internal results. It does not claim NSDA official-result verification.
- No student or result rows are seeded. The requested registration number is a validation/test input only.
- The database role used by the public API has read-only privileges.

## API request

    {
      "searchType": "registration",
      "registrationNumber": "RPL-IS-BBSP-L3-001896",
      "examYear": 2026
    }

## Validation and response behavior

- 200: one or more published results returned.
- 404 RESULT_NOT_FOUND: no published result for the exact registration number/year.
- 422: invalid or unsupported input.
- 429: best-effort in-process rate limit (30 requests per minute per forwarded IP); configure a persistent edge/WAF rate limit before Production.
- 503: Preview database connection not configured.
- 500: generic search failure; database details are never exposed.

## Production readiness

This is Preview-only. No Production environment variable, database, deployment, or main-branch change is part of this implementation. Do not merge or promote without explicit approval. A verified result dataset and an authorized result publication workflow are still required before public results can be displayed.
