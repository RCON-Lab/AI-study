# AI Study Helper — Agent Instructions

## Project identity

AI Study Helper is a small, full-stack learning application built as a practical teaching project. A signed-in learner can paste study notes, ask AI to summarize them or generate a quiz, review previous results, and use a paid plan for a higher monthly request allowance.

The purpose is to build one complete application from an empty repository to a live URL while teaching the team Git, GitHub, AI-assisted development, databases, authentication, testing and deployment.

This is **not AdMuse**. Do not introduce product advertising, image generation, Cloudinary, image editing, ad variations, or any AdMuse-specific data model or business logic.

This file contains lasting project decisions and rules. Keep it accurate as the project evolves. Put feature-specific implementation plans in `prompts/` or `plans/` and record current progress in `PROGRESS.md`.

## Product scope

### Core user journey

1. A visitor opens the application and signs up or signs in.
2. The user opens the study workspace.
3. The user pastes or types study notes.
4. The user chooses one action:
   - **Summarize:** produce a concise, structured summary of the notes.
   - **Generate quiz:** produce questions and answers based on the notes.
5. The user can view the result and save it to their history.
6. The user can return to previous summaries and quizzes.
7. The application checks the user's plan and monthly usage before allowing an AI request.
8. A paid plan provides a higher request allowance than the free plan.

### MVP boundaries

Build the smallest complete and reliable version first.

- Text input only. File uploads, PDF parsing, voice, and image input are out of scope unless separately approved.
- Summary and quiz generation are the first AI actions.
- History belongs to the signed-in user.
- Usage limits must be enforced on the server, not just hidden in the UI.
- Start with a free plan and a clearly defined paid-plan concept. Do not enable real payments until a payment provider and supported country/account arrangement have been verified and approved.
- Do not invent AI capabilities, sample user activity, testimonials, payment status, or usage figures.

## Product and UX principles

- Keep the interface simple enough for a first-time learner to understand without training.
- Make the study workspace the main focus.
- Use clear labels: Summary, Generate quiz, History, Usage, and Plan.
- Show loading, empty, success, and error states.
- Keep generated content readable and easy to copy.
- Make the app responsive on desktop and mobile.
- Do not add features merely because an AI model suggests them. They must support the learning workflow.
- Establish design tokens before building multiple pages. Use the tokens rather than scattering raw colors, font sizes, and radii through components.
- Do not use fake testimonials, fake social proof, or made-up statistics.

## Stack

Use the following stack unless the project owner explicitly approves a change:

- **Application:** Next.js with the App Router and TypeScript.
- **Authentication:** Clerk.
- **Database/backend:** Supabase (hosted PostgreSQL and its server-side data APIs) for the initial implementation.
- **AI:** One selected text-generation API, accessed only from server-side code. Keep provider-specific code behind a small adapter so the provider can be changed deliberately.
- **Deployment:** Vercel for the initial live deployment.
- **Source control and collaboration:** Git and GitHub.

Supabase is the approved database/backend choice for this project. Do not silently replace Supabase with Neon, Firebase, or another backend, Vercel with Render, or Clerk with another auth provider. If a change is genuinely needed, explain the reason and trade-offs and ask first.

## Documentation before coding

Never assume installed package versions or current APIs.

1. Read `package.json` and the lockfile.
2. Check installed versions with the package manager.
3. Read the documentation bundled with the installed packages or their official documentation for those exact versions.
4. For Next.js, inspect the version-matched docs in `node_modules/next/dist/docs/` when available.
5. For Clerk, use the current Clerk documentation and installed SDK types.
6. For Supabase, use the documentation matching the installed `@supabase/supabase-js` and `@supabase/ssr` versions, and verify Row Level Security and server-side client behavior.
7. For Clerk, use the current Clerk documentation and installed SDK types.
8. For the AI provider, verify current request, response, model, rate-limit, and error-handling behavior.
9. When documentation and an installed package disagree, trust the installed package and verify the discrepancy.

## Repository memory files

Keep these files current:

- `AGENTS.md`: project identity, stack, lasting decisions, commands, constraints and agent rules.
- `PLAN.md`: features divided into small tasks, each with an explicit definition of done.
- `PROGRESS.md`: completed work, current task, next task, verification evidence, and decisions made.
- `README.md`: setup instructions, environment variables, scripts, and how to run the project.
- `.env.example`: names and safe placeholders for required environment variables. Never put real secrets here.

A fresh AI coding session must be able to read `AGENTS.md`, `PLAN.md`, and `PROGRESS.md` and understand what to do next without relying on the previous chat.

## Commands

Use the actual scripts in `package.json`. Keep this section updated when scripts are added or changed.

Expected commands, if the matching scripts exist:

```bash
pnpm install
pnpm run dev
pnpm run lint
pnpm run typecheck
pnpm test
pnpm run build
```

For Supabase schema changes, keep SQL migrations in `supabase/migrations/`, inspect each migration before applying it, and enable Row Level Security for user-owned tables.

## Architecture and ownership

Each category of data must have one clear source of truth.

- **Authentication:** Clerk owns authentication and identity. Do not build a second password system or store Clerk passwords.
- **Application user record:** Store the Clerk user ID as the stable external identity key when a local user row is needed for relations. Do not copy Clerk profile fields into the database without a specific requirement.
- **Study content:** Supabase PostgreSQL stores user-owned study sessions and generated results.
- **AI provider:** The AI provider generates content, but it is not the source of truth for saved history or usage. Persist the result in Supabase PostgreSQL after validating it.
- **Plans and limits:** Keep plan definitions and usage-limit logic in one server-side module. Do not scatter plan names or hard-coded limits throughout UI components.
- **Payments:** No payment provider is selected as an approved production integration yet. Do not pretend a user has paid based on a client-side flag or a test checkout.

Keep Supabase database access in a dedicated data-access layer. Functions that read or write private study data must receive the authenticated user's Clerk ID and scope every query to that ID. Never expose a Supabase service-role key to the browser.

## Suggested data model

The first implementation should stay small. Confirm the schema in `PLAN.md` before creating migrations.

Possible entities:

- **User:** local application record keyed by the Clerk user ID, if needed for relations.
- **StudySession:** one user-created study activity, including the source notes, action type, and creation time.
- **StudyResult:** generated summary or quiz output associated with a study session.
- **UsagePeriod:** usage count for a user and a defined billing period.

Use the smallest schema that supports the agreed user journey. Avoid adding organizations, classrooms, teachers, teams, file assets, subscriptions, or complex roles unless the owner approves them.

Store timestamps consistently, preferably in UTC. Define the monthly usage period explicitly and use the same rule in all server-side checks and UI displays.

## Security and correctness invariants

Do not break these invariants.

1. **Authentication:** Every private page, route handler, and server action must verify the signed-in user on the server.
2. **Ownership:** Every read, update, and delete of a study session or result must be scoped to the authenticated user's ID. A user must never access another user's records by changing an ID.
3. **Server-side AI calls:** AI API keys must never be exposed to the browser. AI requests must run on the server.
4. **Input validation:** Validate all user input on the server with a schema validator such as Zod. Set reasonable maximum note lengths and reject empty input.
5. **Output validation:** Treat AI output as untrusted. Validate the response shape before storing or rendering it. Handle malformed or incomplete model responses.
6. **Usage enforcement:** Check and increment usage on the server. A client-side counter is display-only and cannot enforce limits.
7. **Concurrency:** Prevent simultaneous requests from allowing a user to exceed their monthly allowance. Use an atomic Supabase PostgreSQL function or transaction with a unique user/period key.
8. **Failure handling:** Do not charge usage for a request that failed before a successful result was produced, unless an explicitly approved billing policy says otherwise. Make the behavior clear and test it.
9. **No secret leakage:** Never log API keys, Clerk secrets, database URLs, session tokens, or full private notes unnecessarily.
10. **Safe errors:** Return useful user-facing errors without exposing stack traces, SQL, provider secrets, or internal configuration.
11. **Rate and cost control:** Apply server-side request limits and note-length limits. Do not retry non-idempotent or costly AI requests blindly.
12. **Data deletion:** Do not delete user data or reset a database without explicit approval.

## AI generation rules

- Keep all AI provider calls in a dedicated server-side module, not inside React components.
- Use separate, explicit prompt builders for summaries and quizzes.
- Tell the model to use only the supplied notes as the factual basis. If the notes do not contain an answer, it should say so rather than inventing facts.
- Request structured quiz output with a predictable schema, such as question, options, correct answer, and explanation.
- Validate structured output before saving it.
- Set request timeouts and handle provider errors, rate limits, and malformed output.
- Do not send user notes to unrelated services.
- Do not store hidden reasoning or ask the model to reveal it. Store only the user-facing result and any minimal metadata needed by the application.
- Keep model choice and generation settings in server-side configuration.
- Do not switch models or providers without checking cost, quality, availability, and compatibility.

## Plans, limits and payments

The product has a Free plan and a paid plan, but exact quotas and prices must be explicitly agreed in `PLAN.md` before implementation.

- Centralize plan definitions and entitlements in one module.
- Enforce limits on the server before calling the AI provider.
- Show the user's current usage and reset period accurately.
- Make the UI explain what happens when a user reaches the limit.
- Do not use Clerk Billing or Stripe for production until country eligibility, account ownership, settlement, and payout support have been verified. Do not assume test-mode billing means production payments are available.
- Local payment options such as Zaad or eDahab are possible research directions, not approved integrations. Verify provider access, API availability, merchant requirements, and settlement details before planning implementation.
- Never mark an account as paid because a browser request says so. Paid entitlements must come from a trusted, verified server-side payment or subscription record.

## Environment and secrets

- Store secrets in `.env.local` or the environment file required by the installed framework. Ensure secret files are ignored by Git.
- Commit `.env.example` with variable names and safe placeholders only.
- Only variables intentionally prefixed with `NEXT_PUBLIC_` may be exposed to the browser.
- Keep Clerk secret keys, database credentials, and AI API keys server-side.
- Before the first GitHub push, verify `.env*` secrets are ignored and inspect `git status`.
- If a secret is accidentally committed, revoke or rotate it. Deleting it from the latest commit is not enough.

Expected environment variables will be documented in `.env.example`, for example:

```dotenv
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
AI_API_KEY=
AI_BASE_URL=https://api.openai.com/v1/chat/completions
```

Add provider-specific variables only after the provider is selected.

## Git and GitHub workflow

Teach and use the real team workflow:

1. Create a GitHub issue describing one small task and its acceptance criteria.
2. Create a branch for that issue.
3. Make the smallest coherent change.
4. Run relevant checks locally.
5. Review the diff and remove unrelated changes.
6. Commit with a clear message that explains the change.
7. Push the branch and open a pull request linked to the issue.
8. Have another team member review the code and ask questions.
9. Resolve feedback and verify again.
10. Merge only after checks pass and the author can explain the change.

Do not commit directly to the main branch for normal feature work. Do not merge code that the team cannot explain. When a merge conflict occurs, explain what each side changed and resolve it deliberately; do not blindly accept all changes from one side.

## How the AI agent should work

### Small, clear changes

For a small change with clear requirements, implement it, run relevant checks, inspect the diff, and report the outcome.

### Larger features

1. **Understand:** Read this file, `PLAN.md`, `PROGRESS.md`, relevant source files, and version-matched docs.
2. **Clarify:** Ask only when a missing decision materially affects behavior, data, security, cost, or scope. Otherwise choose a conservative default and state it.
3. **Plan:** Break the work into small ordered steps. Each step must include a definition of done and how it will be verified.
4. **Wait for approval:** Do not begin a substantial implementation until the owner approves the plan.
5. **Implement:** Work one step at a time. Avoid unrelated refactors and unnecessary dependencies.
6. **Verify:** Run the checks relevant to the change. Never claim a check passed unless it was actually run.
7. **Review:** Inspect the diff for security issues, ownership mistakes, exposed secrets, broken states, and unnecessary complexity.
8. **Update memory:** Update `PROGRESS.md` with completed work, verification evidence, the current task, and the next task. Propose lasting changes to this file when a project decision changes.

### Teaching mode

This is also a learning project. Explain important implementation decisions in plain language when the team is likely to learn from them, especially:

- what a file or module is responsible for;
- how a request travels from the browser to the server, database, and AI provider;
- why authentication and ownership checks are server-side;
- how Git branches, commits, pull requests, and merge conflicts work;
- what a test proves and what it does not prove.

Do not overwhelm beginners with explanations of every line. Prioritize the reasoning behind the architecture and the code the team is changing.

## UI verification

For each significant UI feature:

- Check desktop and mobile layouts.
- Verify loading, empty, error, and success states.
- Verify keyboard access and visible focus states.
- Confirm that long notes and long AI responses do not break the layout.
- Confirm that history only displays the current user's records.
- Confirm that limit-reached states are clear and do not call the AI provider.

Use the browser testing tool available in the environment when configured. Do not claim visual verification without actually inspecting the rendered application.

## Testing and completion criteria

At minimum, verify:

- Sign-up, sign-in, and sign-out.
- Unauthenticated access to private routes is blocked.
- A user cannot read, update, or delete another user's study records.
- Empty and oversized notes are rejected.
- Summary generation works and handles provider errors.
- Quiz generation returns valid structured content.
- Generated results are saved and appear in the correct user's history.
- Free-plan limits are enforced on the server.
- Concurrent requests cannot bypass usage limits.
- Secrets are not present in client bundles or Git history.
- Production build succeeds.
- The deployed application works with production environment variables.

A task is not done merely because the page renders. It is done when its acceptance criteria pass and the evidence is recorded.

## Reporting after code changes

Use the headings that apply:

- **Done:** What changed and which files changed.
- **Verified:** Checks actually run and their results.
- **Security:** Authentication, ownership, validation, and secret-handling implications.
- **You need to:** Actions that only the project owner can take.
- **Test it yourself:** Short reproduction steps, ending with the expected result.
- **Notes:** Assumptions, trade-offs, and follow-up work.

Never report fictional test output, successful deployment, payment processing, or AI usage.

## Scope protection

Ask before:

- changing the approved stack or adding a new external service;
- adding a dependency that is not clearly necessary;
- changing the database schema in a way that affects existing data;
- deleting or resetting data;
- enabling real payments or spending money on paid AI usage;
- deploying to or changing a production environment;
- expanding the MVP with file uploads, chat tutoring, voice, collaboration, classrooms, or other major features.

Prefer the smallest implementation that completes the agreed learning journey.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
