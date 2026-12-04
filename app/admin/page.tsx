import { Suspense } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Search,
  Settings2,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from "lucide-react";

import AdminLogin from "@/app/admin/components/AdminLogin";
import CandidateManager from "@/app/admin/components/CandidateManager";
import LogoutButton from "@/app/admin/components/LogoutButton";
import RefreshButton from "@/app/admin/components/RefreshButton";
import SettingsPanel from "@/app/admin/components/SettingsPanel";
import VoterEditDialog from "@/app/admin/components/VoterEditDialog";
import VoterImporter from "@/app/admin/components/VoterImporter";
import RohisIcon from "@/app/components/RohisIcon";
import { isAdminRequest } from "@/src/lib/admin-auth";
import { supabaseAdmin } from "@/src/lib/supabase";
import { formatWaktu } from "@/src/lib/rate-limit";
import type {
  CandidateWithVotes,
  ElectionSettings,
  VoterRow,
} from "@/src/lib/types";

const VOTERS_PER_PAGE = 10;
const KELAS_LEVELS = ["X", "XI", "XII"];
const KELAS_PATTERNS: Record<string, string[]> = {
  X: ["X", "X %", "X-%"],
  XI: ["XI", "XI %", "XI-%"],
  XII: ["XII", "XII %", "XII-%"],
};

type AdminTab = "ringkasan" | "kontrol" | "pemilih" | "kandidat";

const ADMIN_TABS: {
  id: AdminTab;
  label: string;
  icon: "chart" | "sliders" | "users" | "candidates";
}[] = [
  { id: "ringkasan", label: "Ringkasan & Real Count", icon: "chart" },
  { id: "kontrol", label: "Kontrol Bilik", icon: "sliders" },
  { id: "pemilih", label: "Data Pemilih (DPT)", icon: "users" },
  { id: "kandidat", label: "Tim Kandidat", icon: "candidates" },
];

type SearchParams = Promise<{
  tab?: string | string[];
  q?: string | string[];
  page?: string | string[];
  kelas?: string | string[];
}>;

async function fetchVoters(
  q: string,
  page: number,
  kelas: string,
): Promise<{ voters: VoterRow[]; total: number }> {
  const from = (page - 1) * VOTERS_PER_PAGE;
  const to = from + VOTERS_PER_PAGE - 1;

  let query = supabaseAdmin
    .from("voters")
    .select("id, nis, nama, kelas, has_voted, voted_at", {
      count: "exact",
    })
    .order("voted_at", { ascending: false, nullsFirst: false })
    .order("nama", { ascending: true })
    .range(from, to);

  if (q) {
    query = query.ilike("nis", `%${q}%`);
  }

  if (KELAS_PATTERNS[kelas]) {
    const conditions = KELAS_PATTERNS[kelas]
      .map((value, index) =>
        index === 0
          ? `kelas.eq.${value}`
          : `kelas.ilike."${value}"`,
      )
      .join(",");
    query = query.or(conditions);
  }

  const { data, error, count } = await query;
  if (error) {
    console.error("[admin] Gagal memuat daftar voters:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
  }
  return { voters: (data ?? []) as VoterRow[], total: count ?? 0 };
}

function TabIcon({ kind }: { kind: "chart" | "sliders" | "users" | "candidates" }) {
  switch (kind) {
    case "chart":
      return <BarChart3 className="size-4" aria-hidden="true" />;
    case "sliders":
      return <Settings2 className="size-4" aria-hidden="true" />;
    case "users":
      return <Users className="size-4" aria-hidden="true" />;
    case "candidates":
      return <UserPlus className="size-4" aria-hidden="true" />;
  }
}

function StatCard({
  icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  tone?: "neutral" | "emerald" | "amber";
}) {
  const iconStyle =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700"
      : tone === "amber"
        ? "bg-amber-50 text-amber-700"
        : "bg-slate-100 text-slate-600";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span
          className={`flex size-8 items-center justify-center rounded-lg ${iconStyle}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
    </div>
  );
}

function StatsSection({
  total,
  voted,
  candidates,
  totalVotes,
}: {
  total: number;
  voted: number;
  candidates: CandidateWithVotes[];
  totalVotes: number;
}) {
  const notVoted = Math.max(total - voted, 0);
  const participation = total > 0 ? Math.round((voted / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Users className="size-4" aria-hidden="true" />}
          label="Total DPT"
          value={total}
        />
        <StatCard
          icon={<UserCheck className="size-4" aria-hidden="true" />}
          label="Sudah Memilih"
          value={voted}
          tone="emerald"
        />
        <StatCard
          icon={<UserX className="size-4" aria-hidden="true" />}
          label="Belum Memilih"
          value={notVoted}
          tone="amber"
        />
        <StatCard
          icon={<BarChart3 className="size-4" aria-hidden="true" />}
          label="Partisipasi"
          value={`${participation}%`}
          tone="emerald"
        />
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Real Count Sementara
            </p>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Perolehan Suara Kandidat
            </h2>
          </div>
          <span className="rounded-full border border-slate-200 bg-[#FAFAF9] px-3 py-1 font-mono text-xs font-semibold text-slate-700 tabular-nums">
            Total {totalVotes} suara masuk
          </span>
        </div>

        {candidates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-[#FAFAF9] p-6 text-center text-sm text-slate-500">
            Belum ada tim kandidat yang terdaftar.
          </p>
        ) : (
          <div className="space-y-5">
            {candidates.map((candidate) => {
              const percent =
                totalVotes > 0
                  ? Math.round((candidate.total_votes / totalVotes) * 100)
                  : 0;
              return (
                <div
                  key={candidate.id}
                  className="rounded-xl border border-slate-200/70 bg-[#FAFAF9] p-4"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 tabular-nums">
                        {String(candidate.nomor_urut).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {candidate.nama_kandidat}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {candidate.anggota_2_nama} &middot;{" "}
                          {candidate.anggota_3_nama}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono tabular-nums">
                      <span className="text-sm font-bold text-slate-900">
                        {percent}%
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        ({candidate.total_votes} suara)
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-[width] duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function VoterList({
  voters,
  q,
  kelas,
  classes,
  page,
  total,
  totalPages,
}: {
  voters: VoterRow[];
  q: string;
  kelas: string;
  classes: string[];
  page: number;
  total: number;
  totalPages: number;
}) {
  const start = total === 0 ? 0 : (page - 1) * VOTERS_PER_PAGE + 1;
  const end = Math.min(page * VOTERS_PER_PAGE, total);

  function hrefForPage(target: number): string {
    const params = new URLSearchParams();
    params.set("tab", "pemilih");
    if (q) params.set("q", q);
    if (kelas) params.set("kelas", kelas);
    if (target > 1) params.set("page", String(target));
    return `/admin?${params.toString()}`;
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Users className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Daftar Pemilih Tetap
          </p>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Data Pemilih ({total})
          </h2>
        </div>
      </div>

      <form
        method="get"
        action="/admin"
        className="mb-5 flex flex-col gap-2.5 sm:flex-row"
      >
        <input type="hidden" name="tab" value="pemilih" />
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari NIS pemilih..."
            inputMode="numeric"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
          />
        </div>
        <select
          name="kelas"
          defaultValue={kelas}
          aria-label="Filter kelas"
          className="h-11 rounded-xl border border-slate-200 bg-[#FAFAF9] px-3.5 text-sm text-slate-700 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
        >
          <option value="">Semua Kelas</option>
          {classes.map((item) => (
            <option key={item} value={item}>
              Kelas {item}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
        >
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          Filter
        </button>
        {(q || kelas) && (
          <Link
            href="/admin?tab=pemilih"
            aria-label="Reset filter"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <X className="size-4" aria-hidden="true" />
          </Link>
        )}
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-[#FAFAF9]">
            <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">NIS</th>
              <th className="px-4 py-3">Nama Lengkap</th>
              <th className="px-4 py-3">Kelas</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {voters.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  {q || kelas
                    ? "Tidak ada pemilih yang cocok dengan filter."
                    : "Belum ada data pemilih."}
                </td>
              </tr>
            ) : (
              voters.map((voter) => (
                <tr key={voter.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-slate-700">
                    {voter.nis}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {voter.nama}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{voter.kelas}</td>
                  <td className="px-4 py-3">
                    {voter.has_voted ? (
                      <span
                        title={formatWaktu(voter.voted_at)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                      >
                        <span
                          className="size-1.5 rounded-full bg-emerald-600"
                          aria-hidden="true"
                        />
                        Sudah Memilih
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        <span
                          className="size-1.5 rounded-full bg-slate-400"
                          aria-hidden="true"
                        />
                        Belum
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <VoterEditDialog voter={voter} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
        <p>
          {total === 0
            ? "Tidak ada data"
            : `Menampilkan ${start}–${end} dari ${total} pemilih`}
        </p>
        <div className="flex items-center gap-2">
          {page > 1 ? (
            <Link
              href={hrefForPage(page - 1)}
              aria-label="Halaman sebelumnya"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Sebelumnya
            </Link>
          ) : (
            <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200/70 bg-slate-50 px-3 text-xs font-semibold text-slate-400">
              <ChevronLeft className="size-4" aria-hidden="true" />
              Sebelumnya
            </span>
          )}

          <span className="px-1 font-mono text-xs font-semibold text-slate-600 tabular-nums">
            {page} / {totalPages}
          </span>

          {page < totalPages ? (
            <Link
              href={hrefForPage(page + 1)}
              aria-label="Halaman berikutnya"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Berikutnya
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200/70 bg-slate-50 px-3 text-xs font-semibold text-slate-400">
              Berikutnya
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

function AdminSkeleton() {
  return (
    <div className="min-h-[100dvh] bg-[#FAFAF9]">
      <div className="h-16 border-b border-slate-200/80 bg-white" />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
        <div className="space-y-2">
          <div className="h-3 w-36 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-64 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-11 w-full max-w-xl animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
      </div>
    </div>
  );
}

async function AdminContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  if (!(await isAdminRequest())) {
    return <AdminLogin />;
  }

  const params = await searchParams;
  const rawQ = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = (rawQ ?? "").trim();
  const rawKelas = Array.isArray(params.kelas)
    ? params.kelas[0]
    : params.kelas;
  const kelas = (rawKelas ?? "").trim();
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const parsedPage = Number.parseInt(rawPage ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const validTabs = new Set<AdminTab>([
    "ringkasan",
    "kontrol",
    "pemilih",
    "kandidat",
  ]);
  const activeTab: AdminTab =
    rawTab && validTabs.has(rawTab as AdminTab)
      ? (rawTab as AdminTab)
      : q || kelas || rawPage
        ? "pemilih"
        : "ringkasan";

  const [
    settingsRes,
    totalRes,
    votedRes,
    candidatesRes,
    votesRes,
    votersResult,
  ] = await Promise.all([
    supabaseAdmin
      .from("settings")
      .select("is_voting_open, show_live_count, election_title")
      .eq("id", 1)
      .single(),
    supabaseAdmin
      .from("voters")
      .select("*", { count: "exact", head: true }),
    supabaseAdmin
      .from("voters")
      .select("*", { count: "exact", head: true })
      .eq("has_voted", true),
    supabaseAdmin
      .from("candidates")
      .select(
        "id, nomor_urut, nama_kandidat, kelas, foto_url, anggota_2_nama, anggota_2_kelas, anggota_2_foto_url, anggota_3_nama, anggota_3_kelas, anggota_3_foto_url, visi, misi",
      )
      .order("nomor_urut", { ascending: true }),
    supabaseAdmin.from("votes").select("candidate_id"),
    fetchVoters(q, page, kelas),
  ]);

  const { voters, total: voterTotal } = votersResult;
  const voterTotalPages = Math.max(
    1,
    Math.ceil(voterTotal / VOTERS_PER_PAGE),
  );

  const settings = (settingsRes.data as ElectionSettings | null) ?? {
    is_voting_open: false,
    show_live_count: false,
    election_title: "Pemilihan Ketua IRMA",
  };

  for (const [label, result] of [
    ["settings", settingsRes],
    ["voters total", totalRes],
    ["voters sudah memilih", votedRes],
    ["candidates", candidatesRes],
    ["votes", votesRes],
  ] as const) {
    if (result.error) {
      console.error(`[admin] Query ${label} gagal:`, {
        code: result.error.code,
        message: result.error.message,
        details: result.error.details,
        hint: result.error.hint,
      });
    }
  }

  const total = totalRes.count ?? 0;
  const voted = votedRes.count ?? 0;

  const voteCounts = new Map<string, number>();
  for (const vote of (votesRes.data ?? []) as { candidate_id: string }[]) {
    voteCounts.set(
      vote.candidate_id,
      (voteCounts.get(vote.candidate_id) ?? 0) + 1,
    );
  }

  const candidates: CandidateWithVotes[] = (
    (candidatesRes.data ?? []) as Omit<CandidateWithVotes, "total_votes">[]
  ).map((candidate) => ({
    ...candidate,
    total_votes: voteCounts.get(candidate.id) ?? 0,
  }));

  const totalVotes = (votesRes.data ?? []).length;

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF9] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-8 items-center justify-center rounded-lg bg-emerald-700 text-white"
              aria-hidden="true"
            >
              <RohisIcon className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                IRMA SMKN 1 Banjar
              </p>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Panel Panitia Pemilihan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                settings.is_voting_open
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  settings.is_voting_open ? "bg-emerald-600" : "bg-rose-600"
                }`}
                aria-hidden="true"
              />
              {settings.is_voting_open ? "Bilik Dibuka" : "Bilik Ditutup"}
            </span>
            <RefreshButton />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-7">
        {/* Election Heading */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Dasbor Pemilihan
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {settings.election_title}
          </h1>
        </div>

        {/* Clean Tab Navigation */}
        <nav
          aria-label="Navigasi Dasbor Admin"
          className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs"
        >
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const href =
              tab.id === "ringkasan" ? "/admin" : `/admin?tab=${tab.id}`;
            return (
              <Link
                key={tab.id}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <TabIcon kind={tab.icon} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Active Tab Content */}
        {activeTab === "ringkasan" && (
          <StatsSection
            total={total}
            voted={voted}
            candidates={candidates}
            totalVotes={totalVotes}
          />
        )}

        {activeTab === "kontrol" && (
          <div className="max-w-2xl">
            <SettingsPanel settings={settings} />
          </div>
        )}

        {activeTab === "pemilih" && (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <VoterImporter />
            </div>
            <div className="lg:col-span-8">
              <VoterList
                voters={voters}
                q={q}
                kelas={kelas}
                classes={KELAS_LEVELS}
                page={page}
                total={voterTotal}
                totalPages={voterTotalPages}
              />
            </div>
          </div>
        )}

        {activeTab === "kandidat" && (
          <CandidateManager candidates={candidates} />
        )}
      </main>
    </div>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
