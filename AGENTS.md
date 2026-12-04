# Project Context: Sistem Pemilihan Ketua IRMA

## Tech Stack
- **Framework:** Next.js 15/16 (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL) via `@supabase/supabase-js`
- **Icons:** `lucide-react`

## Architecture & Security Rules
1. **Server-Side Database Access Only:**
   - All database queries and mutations MUST run inside Next.js Server Actions or Route Handlers using `SUPABASE_SERVICE_ROLE_KEY`.
   - NEVER expose `SUPABASE_SERVICE_ROLE_KEY` to the client bundle.
   - Reference `schema.sql` for exact table and column names.

2. **Authentication Flow (NIS Only - No Password/OTP):**
   - Do NOT use Supabase Auth.
   - Step 1: User submits `nis`. Server checks `voters` table. If `has_voted` is `true`, reject immediately with the timestamp.
   - Step 2: Return `id`, `nama`, and `kelas` to UI for user confirmation ("Apakah data ini benar milik kamu?").
   - Step 3: Upon confirmation, sign a lightweight session token (using `jose` or HMAC SHA-256 with `SESSION_SECRET`) containing `voter_id` and store it in an `HttpOnly`, `SameSite=Lax` cookie (`irma_voter_session`).
   - Implement simple in-memory or header-based rate limiting on the NIS lookup action to prevent rapid NIS enumeration.

3. **Voting Integrity:**
   - Before rendering the ballot or accepting a vote, verify `settings.is_voting_open === true`.
   - Execute voting exclusively by calling the PostgreSQL RPC function `submit_vote(p_voter_id, p_candidate_id)`.
   - After a successful vote, clear the `irma_voter_session` cookie and redirect to `/terima-kasih`.

4. **Admin Access:**
   - Protect `/admin` routes using a simple password check against `process.env.ADMIN_PASSWORD` stored in a separate `HttpOnly` cookie (`irma_admin_session`).

## Environment Variables Required
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SESSION_SECRET`
- `ADMIN_PASSWORD`


- **Next.js Config Rule:** `cacheComponents` is enabled in Next.js config. NEVER use `export const dynamic = "force-dynamic"`. Wrap dynamic data/cookie access inside `<Suspense>` boundaries if required by Next.js build.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
