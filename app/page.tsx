import VoterLookupForm from "@/app/components/VoterLookupForm";
import RohisIcon from "@/app/components/RohisIcon";
import { supabaseAdmin } from "@/src/lib/supabase";
import type { ElectionSettings } from "@/src/lib/types";

export const instant = false;

async function getSettings(): Promise<ElectionSettings> {
  const fallback: ElectionSettings = {
    is_voting_open: false,
    show_live_count: false,
    election_title: "Pemilihan Ketua Rohis",
  };
  try {
    const { data, error } = await supabaseAdmin
      .from("settings")
      .select("is_voting_open, show_live_count, election_title")
      .eq("id", 1)
      .single();
    if (error || !data) return fallback;
    return data as ElectionSettings;
  } catch {
    return fallback;
  }
}

export default async function Home() {
  const settings = await getSettings();
  const isOpen = settings.is_voting_open;

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF9] text-slate-900">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-4 py-6 sm:py-8">
        {/* Minimalist Top Bar */}
        <header className="flex items-start justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white"
              aria-hidden="true"
            >
              <RohisIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Rohis SMKN 1 Banjar
              </p>
              <h1 className="mt-0.5 text-sm font-bold tracking-tight text-slate-900">
                {settings.election_title}
              </h1>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
              isOpen
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                isOpen ? "bg-emerald-600" : "bg-rose-600"
              }`}
              aria-hidden="true"
            />
            {isOpen ? "Bilik Dibuka" : "Bilik Ditutup"}
          </span>
        </header>

        {/* Single-Purpose Focus Main Area */}
        <main className="my-auto py-8">
          <div className="mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Verifikasi Pemilih
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Masuk ke Bilik Suara
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Masukkan Nomor Induk Siswa (NIS) kamu yang terdaftar pada DPT untuk
              memulai pemilihan.
            </p>
          </div>

          <VoterLookupForm isOpen={isOpen} />
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-slate-200/80 pt-4 text-center">
          <p className="text-xs text-slate-500">
            Satu NIS hanya berlaku untuk satu suara. Pilihanmu dijaga kerahasiaannya.
          </p>
        </footer>
      </div>
    </div>
  );
}
