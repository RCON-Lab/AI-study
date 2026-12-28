# AI Study Helper implementation plan

## Decisions

- Next.js App Router and TypeScript.
- Clerk owns authentication.
- Supabase hosts PostgreSQL and provides the server-side database client.
- No Prisma or second authentication system.
- Free plan starts at 10 AI requests per UTC calendar month. Paid plan is represented in the data model but is not enabled or sold until payment eligibility and a provider are approved.
- AI provider calls stay behind a server-side adapter and require an explicitly configured API key.

## Tasks

### 1. Foundation and design system

Done when the app has a runnable Next.js shell, shared design tokens, responsive layout, environment template, and safe public/private route boundaries.

Verify with lint, typecheck, build, and desktop/mobile browser inspection.

### 2. Supabase schema and data access

Create SQL migrations for users, study sessions, study results, and monthly usage. Add Row Level Security and server-side data-access functions scoped by Clerk user ID. Add an atomic usage reservation function.

Done when private records cannot be queried without an authenticated Clerk ID and concurrent usage reservations cannot exceed the configured limit.

Verify by reviewing SQL and running unit/integration tests against configured Supabase services when available.

### 3. Clerk authentication

Protect the study workspace and API routes on the server. Add sign-in, sign-up, and sign-out controls using Clerk's current Next.js SDK APIs.

Done when unauthenticated users are redirected/blocked and authenticated users receive their own Clerk ID server-side.

Verify with browser flows and route tests.

### 4. Study generation

Build summary and quiz actions with server-side validation, length limits, usage enforcement, provider timeout/error handling, structured output validation, and persistence.

Done when successful results appear in the workspace and failed requests do not consume usage.

Verify with unit tests for validation, malformed output, provider errors, and limit enforcement.

### 5. History, usage, and plan UI

Show the current user's saved results, current monthly usage, reset date, and plan label. Include loading, empty, success, error, and limit-reached states.

Done when all history queries are ownership-scoped and the UI works on desktop and mobile with keyboard-visible focus.

Verify with browser inspection and tests.

### 6. Documentation and handoff

Update README, PROGRESS, and AGENTS with real commands, environment variables, verification evidence, and remaining owner-only setup.

Done when a fresh session can continue from the repository memory files.
