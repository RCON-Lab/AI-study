# AI Study Helper work log

This file is the handoff record for the next developer or coding agent.

## 2026-12-28 — Foundation and first study flow

### Completed

- Confirmed the repository started empty except for `AGENTS.md`.
- Updated `AGENTS.md` to use Supabase PostgreSQL/server APIs instead of Neon and Prisma. Clerk remains the only authentication system.
- Added `PLAN.md`, `PROGRESS.md`, `README.md`, and `.env.example`.
- Scaffolded Next.js 16.5.3 with the App Router and TypeScript.
- Added the responsive StudyFlow landing page in `app/page.tsx` and shared styles in `app/globals.css`.
- Added Clerk provider/middleware boundaries in `app/layout.tsx` and `proxy.ts`.
- Made the landing page and proxy gracefully show a setup state when Clerk keys are absent, so local UI work can be previewed before credentials are added.
- Added the protected study page and client workspace in `app/study/page.tsx` and `components/study-workspace.tsx`.
- Added server routes for generation and history in `app/api/generate/route.ts` and `app/api/history/route.ts`.
- Added server-only AI adapter, Supabase client, plans, and data-access modules in `lib/`.
- Added the initial Supabase schema and atomic monthly usage reservation function in `supabase/migrations/202603010001_initial.sql`.
- Added reusable Zod validation and unit tests in `lib/validation.ts`, `lib/validation.test.ts`, and `lib/plans.test.ts`.
- Added `release_usage` and server-side rollback so a failed generation does not consume a monthly request.
- Direct TypeScript verification found and fixed the scaffold-only `LayoutProps` type reference in `app/layout.tsx` by using React's `ReactNode` type.
- Removed the scaffold's `next/font/google` dependency so production builds do not need network access to Google Fonts; the CSS system font stack remains in place.
- Wrapped landing-page Clerk controls in `Suspense` after Next Cache Components correctly identified them as request-dependent during prerendering.
- Upgraded `@clerk/nextjs` from Core 2 v6.39.12 to Core 3 v7.15.3 and replaced removed `SignedIn`/`SignedOut` controls with Core 3 `Show` controls.
- Re-ran TypeScript, ESLint, 5 unit tests, and the production build after the Clerk upgrade; all passed.
- Restarted the dev server and verified the landing page renders the `Start studying free` control without the Core 2 error.
- Added declared scripts for lint, typecheck, test, and build.
- Installed the shared Clerk plugin/MCP package for supported user-level agents, including VS Code, Codex, Cursor, and Claude Code. Restart those tools to load it.

### Current blocker

- The project owner has supplied Clerk, Supabase, and AI configuration and applied the Supabase migration. Secret values were not read or printed by the agent.
- The first pnpm link pass had incomplete Windows executable links; a clean offline repair restored the required tools and optional Rollup package.
- `.env.local` is not present. Clerk keys, Supabase credentials, and an AI provider key are still required from the project owner.
- The Supabase migration has not yet been applied to a project.

### Next actions

1. Add integration tests for usage limits, malformed AI output, and ownership-scoped data access.
2. Inspect authenticated generation and history with a signed-in browser session.
3. Configure production deployment and verify production environment variables.

### Important implementation notes

- Clerk owns identity; Supabase is only the application database/backend.
- The API uses the Clerk user ID on every history and save operation.
- The Supabase service-role key is server-only and must never be exposed to the browser.
- Free plan allowance is currently 10 AI requests per UTC calendar month.
- The AI adapter targets an OpenAI-compatible chat-completions endpoint through `AI_BASE_URL`; this is an adapter choice, not a finalized provider decision.

### Verification completed

- TypeScript: passed with `tsc --noEmit`.
- ESLint: passed with the installed ESLint binary.
- Unit tests: passed — 2 files, 5 tests.
- Production build: passed with Next.js 16.5.3 after removing network-dependent Google font loading and adding Suspense around Clerk controls.
- Browser smoke test: landing page rendered at `http://localhost:3000/`; unauthenticated `/study` redirected to `/`.
- The development server is currently running on port 3000 for owner testing.
