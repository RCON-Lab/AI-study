# AI Study Helper

AI Study Helper lets signed-in learners turn study notes into summaries and quizzes, then revisit their saved results.

## Stack

- Next.js App Router and TypeScript
- Clerk authentication
- Supabase PostgreSQL and server-side data access
- A server-side text-generation provider adapter
- Vercel deployment target

## Local setup

1. Install dependencies with `pnpm install` (the repository currently has `pnpm-lock.yaml`).
2. Copy `.env.example` to `.env.local` and fill in the Clerk, Supabase, and AI provider values.
3. Apply the SQL files in `supabase/migrations/` to the intended Supabase project.
4. Run `npm run dev`.

Run `pnpm run lint`, `pnpm run typecheck`, `pnpm test`, and `pnpm run build` before a handoff.

The AI adapter uses an OpenAI-compatible chat-completions endpoint. Set `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` for the selected provider; keys are only read by server code.

## Security notes

Clerk is the source of authentication identity. Private study data is scoped by the authenticated Clerk user ID. Supabase service credentials and AI credentials must remain server-side.
