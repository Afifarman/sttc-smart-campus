# STTC Smart Campus

A bilingual-ready digital campus foundation for Success Technical Training Center (STTC), Rangpur.

## Technology
- Next.js App Router
- React and TypeScript (strict mode)
- CSS Modules-free global design system
- Supabase integration planned; no credentials are required for the public landing page

## Requirements
- Node.js 20.9 or newer (Node.js 22 LTS recommended)
- npm 10 or newer

## Local development
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Quality checks
```bash
npm run lint
npm run typecheck
npm run build
```

## Environment
Copy `.env.example` to `.env.local` only when Supabase is configured. Never commit real keys, service-role keys, passwords, or private credentials. Public Supabase keys are still subject to strict Row Level Security policies.

## Repository workflow
- Work on a feature branch.
- Open a pull request into `main`.
- Verify the GitHub Actions checks and Vercel Preview before merging.
- Do not merge or deploy to Production without explicit project-owner approval.

## Planned modules
Public website, bilingual content, courses, online admission, student portal, NSDA assessment management, attendance, lab inventory, accounts, reporting, and role-based administration.
