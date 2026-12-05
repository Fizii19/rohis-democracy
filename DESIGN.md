# UI/UX & Design Guidelines — Editorial Modern & Clean Civic Tech

## Aesthetic Direction
- **Identity:** Rohis SMKN 1 Banjar — Modern, editorial, trustworthy, high-contrast, mobile-first civic tech.
- **Anti-Slop Principles:**
  - No stacked heavy cards, thick borders, or decorative dark-green dotted/gradient backgrounds.
  - Ultra-thin surfaces (`border-slate-200/80`) with subtle elevation (`shadow-xs`) on a clean `#FAFAF9` Stone 50 canvas.
  - High-contrast typographic hierarchy: bold tight headings (`tracking-tight font-bold text-slate-900`) paired with crisp uppercase tracking labels (`uppercase tracking-wider text-xs font-semibold text-slate-500`).

## Color Palette
- **Canvas / Ground:** `#FAFAF9` (Stone 50)
- **Card Surface:** `#FFFFFF` with `border-slate-200/80` and `shadow-xs`
- **Text Primary:** `#0F172A` (Slate 900)
- **Text Secondary:** `#475569` (Slate 600)
- **Text Muted:** `#64748B` (Slate 500)
- **Primary Accent:** `#047857` (Emerald 700) — hover `#065F46` (Emerald 800)
- **Secondary Accent (Candidate Number Badge Only):** `#B45309` (Amber 700)

## Layout & Component Rules
1. **Mobile-First Ergonomics:**
   - All primary buttons and inputs meet `>= 48px` (`h-12` / `min-h-12`, NIS input `h-14`).
   - Centered vertical/horizontal single-purpose layout (`min-h-[100dvh] flex flex-col justify-between`) inside `max-w-md mx-auto px-4` for `/` and `/admin` login.

2. **Landing Page (`/`):**
   - Minimalist top bar: Organization name (`Rohis SMKN 1 Banjar`), election title, and compact status pill (`● Bilik Dibuka` / `● Bilik Ditutup`).
   - Single-purpose NIS input (`h-14 text-lg tracking-widest font-mono text-center`) and full-width CTA (`h-12 rounded-xl`).
   - Post-lookup identity confirmation styled as a clean **Digital Pass** displaying Nama, Kelas, and NIS, with side-by-side `"Bukan Saya"` and `"Masuk Bilik Suara"` actions.

3. **Ballot Booth (`/bilik-suara` — 3-Member Team Packages):**
   - Container `max-w-5xl mx-auto px-4 py-8` with responsive grid `grid-cols-1 lg:grid-cols-3 gap-6`.
   - **Team Card Structure:**
     - **Header:** Large editorial candidate number (`01`, `02`, `03`) with Amber 700 (`#B45309`) accent + `"TIM KANDIDAT"` label.
     - **3-Member Visual Showcase:**
       - Member 1 (Ketua Tim / Kelas XI): Featured at top/center with `4:5` portrait (`rounded-xl object-cover`), full name, and class badge.
       - Member 2 (Kelas XI) & Member 3 (Kelas X): Side-by-side `grid-cols-2 gap-3` below with `rounded-lg` avatar, name, and class badge.
       - Initials fallback avatar on neutral background (`bg-slate-100 text-slate-700`) whenever `foto_url` is absent or fails to load.
     - **Visi & Misi:** Readable Visi blockquote + smooth in-card accordion triggered by `"Lihat Misi & Program"` so cards align cleanly while collapsed.
     - **Sticky Footer (`mt-auto`):** Full-width `"Pilih Tim 01"` CTA button.
   - **Confirmation Modal:** `backdrop-blur-sm bg-slate-900/40`, displaying the candidate number and all three team members before `"Kirim Suara Sekarang"`.

4. **Thank You Receipt (`/terima-kasih`) & Admin Dashboard (`/admin`):**
   - `/terima-kasih`: Minimalist digital participation receipt with smooth animated check icon, recorded timestamp, and return-to-home action.
   - `/admin`: Clean tabbed dashboard (`Ringkasan & Real Count`, `Kontrol Bilik`, `Data Pemilih (DPT)`, `Tim Kandidat`), proportional candidate progress bars, and DPT table with status badges (`Sudah Memilih` / `Belum`).
