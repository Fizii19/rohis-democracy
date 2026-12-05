import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import BallotGrid from "@/app/bilik-suara/BallotGrid";
import RohisIcon from "@/app/components/RohisIcon";
import { supabaseAdmin } from "@/src/lib/supabase";
import { VOTER_COOKIE, verifyVoterSession } from "@/src/lib/session";
import type { Candidate, ElectionSettings } from "@/src/lib/types";

async function BilikSuaraContent() {
  const cookieStore = await cookies();
  const session = await verifyVoterSession(cookieStore.get(VOTER_COOKIE)?.value);
  if (!session) redirect("/");

  const { data: voter } = await supabaseAdmin
    .from("voters")
    .select("id, nama, kelas, has_voted")
    .eq("id", session.voter_id)
    .maybeSingle();
  if (!voter) redirect("/");
  if (voter.has_voted) redirect("/terima-kasih");

  const { data: settingsData } = await supabaseAdmin
    .from("settings")
    .select("is_voting_open, show_live_count, election_title")
    .eq("id", 1)
    .single();
  const settings = settingsData as ElectionSettings | null;
  const isOpen = settings?.is_voting_open ?? false;

  if (!isOpen) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-7 text-center shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            <span className="size-1.5 rounded-full bg-rose-600" aria-hidden="true" />
            Bilik Ditutup
          </span>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            Bilik Suara Sedang Ditutup
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Pemilihan belum dimulai atau sudah ditutup oleh panitia. Silakan kembali
            ke beranda.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    );
  }

  const { data: candidatesData } = await supabaseAdmin
    .from("candidates")
    .select(
      "id, nomor_urut, nama_kandidat, kelas, foto_url, anggota_2_nama, anggota_2_kelas, anggota_2_foto_url, anggota_3_nama, anggota_3_kelas, anggota_3_foto_url, visi, misi",
    )
    .order("nomor_urut", { ascending: true });
  const candidates = (candidatesData ?? []) as Candidate[];

  return (
    <main className="flex-1 pb-12">
      {/* Voter identity bar */}
      <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Pemilih Aktif
            </p>
            <p className="truncate text-sm font-bold text-slate-900">
              {voter.nama}
              <span className="ml-2 font-normal text-slate-500">
                &middot; {voter.kelas}
              </span>
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Terverifikasi
          </span>
        </div>
      </div>

      {/* Main Ballot Container */}
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {settings?.election_title ?? "Pemilihan Ketua Rohis"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pilih Tim Kandidat
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Setiap nomor urut merupakan satu paket tim kepemimpinan (Ketua Tim &amp; 2
            Anggota). Tinjau visi serta misi setiap tim sebelum memberikan suara.
          </p>
        </div>

        <BallotGrid candidates={candidates} />
      </div>
    </main>
  );
}

function BallotSkeleton() {
  return (
    <main className="flex-1 pb-12">
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="space-y-1.5">
            <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 space-y-2">
          <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-80 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[520px] animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#FAFAF9] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-8 items-center justify-center rounded-lg bg-emerald-700 text-white"
              aria-hidden="true"
            >
              <RohisIcon className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Rohis SMKN 1 Banjar
              </p>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Bilik Suara Digital
              </p>
            </div>
          </div>
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">
            Suara rahasia &amp; tidak dapat diubah
          </span>
        </div>
      </header>
      <Suspense fallback={<BallotSkeleton />}>
        <BilikSuaraContent />
      </Suspense>
    </div>
  );
}
