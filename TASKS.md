# Implementation Roadmap

- [x] **Step 1: Project Setup & Supabase Admin Client**
  - Install `@supabase/supabase-js`, `lucide-react`, and `jose`.
  - Create `src/lib/supabase.ts` initializing the server-only Supabase client with `SUPABASE_SERVICE_ROLE_KEY`.
  - Create `src/lib/session.ts` for signing/verifying `irma_voter_session` and `irma_admin_session` cookies.
  - Create `.env.example` listing all required variables from `AGENTS.md`.

- [x] **Step 2: Landing & NIS Verification Flow (`/`)**
  - Build mobile-first landing page showing election title and open/closed status from `settings`.
  - Implement NIS lookup form (numeric keyboard `inputMode="numeric"`).
  - Build confirmation card showing `nama` and `kelas` from `voters` before setting the session cookie and redirecting to `/bilik-suara`.
  - Handle clear error states: NIS not found, NIS already voted (show formatted `voted_at` time), or voting currently closed.

- [x] **Step 3: Digital Ballot & Thank You Page (`/bilik-suara`, `/terima-kasih`)**
  - Protect `/bilik-suara` by verifying `irma_voter_session` cookie and re-checking `has_voted === false` on the server.
  - Fetch and render `candidates` ordered by `nomor_urut`.
  - Implement confirmation modal and Server Action calling `supabase.rpc('submit_vote', ...)`.
  - Clear session cookie on success and redirect to `/terima-kasih` with a receipt timestamp.

- [x] **Step 4: Admin Dashboard (`/admin`)**
  - Build password login gate matching `ADMIN_PASSWORD`.
  - Add switches to toggle `settings.is_voting_open` and `settings.show_live_count`.
  - Display turnout stats (Total DPT, Sudah Memilih, Belum Memilih, Persentase) and candidate vote breakdown bar chart.
  - Add a simple CSV bulk importer textarea/file upload for adding voters (`nis,nama,kelas`) and a form to add/edit candidates.