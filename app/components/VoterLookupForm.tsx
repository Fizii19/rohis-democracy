"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import {
  confirmVoter,
  lookupNis,
  type LookupResult,
} from "@/app/actions/voter";
import { formatWaktu } from "@/src/lib/rate-limit";

type Voter = { id: string; nama: string; kelas: string };
type Feedback = { tone: "error" | "warning"; title: string; detail?: string };

function feedbackFromResult(result: LookupResult): Feedback | null {
  switch (result.status) {
    case "not_found":
      return {
        tone: "error",
        title: "NIS tidak ditemukan",
        detail: "Periksa kembali nomor induk siswa kamu, lalu coba lagi.",
      };
    case "already_voted":
      return {
        tone: "warning",
        title: "NIS ini sudah memilih",
        detail: `Suara tercatat pada ${formatWaktu(result.voted_at)}.`,
      };
    case "closed":
      return {
        tone: "warning",
        title: "Bilik suara sedang ditutup",
        detail: "Pemilihan belum atau sudah tidak dibuka. Hubungi panitia.",
      };
    case "rate_limited":
      return {
        tone: "error",
        title: "Terlalu banyak percobaan",
        detail: "Tunggu sekitar satu menit sebelum mencoba lagi.",
      };
    case "error":
      return { tone: "error", title: "Terjadi kesalahan", detail: result.message };
    default:
      return null;
  }
}

export default function VoterLookupForm({ isOpen }: { isOpen: boolean }) {
  const router = useRouter();
  const [nis, setNis] = useState("");
  const [voter, setVoter] = useState<Voter | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function handleLookup(event: React.FormEvent) {
    event.preventDefault();
    if (loading || !isOpen) return;
    setLoading(true);
    setFeedback(null);
    try {
      const result = await lookupNis(nis);
      if (result.status === "ok") {
        setVoter(result.voter);
      } else {
        setVoter(null);
        setFeedback(feedbackFromResult(result));
      }
    } catch {
      setFeedback({
        tone: "error",
        title: "Gagal terhubung",
        detail: "Periksa koneksi internet kamu lalu coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    if (!voter || confirming) return;
    setConfirming(true);
    setFeedback(null);
    try {
      const result = await confirmVoter(voter.id);
      if (result.status === "ok") {
        router.push("/bilik-suara");
        return;
      }
      if (result.status === "already_voted") {
        setFeedback({
          tone: "warning",
          title: "NIS ini sudah memilih",
          detail: `Suara tercatat pada ${formatWaktu(result.voted_at)}.`,
        });
      } else if (result.status === "closed") {
        setFeedback(feedbackFromResult(result));
      } else {
        setFeedback({ tone: "error", title: "Gagal", detail: result.message });
      }
      setVoter(null);
    } catch {
      setFeedback({
        tone: "error",
        title: "Gagal terhubung",
        detail: "Periksa koneksi internet kamu lalu coba lagi.",
      });
    } finally {
      setConfirming(false);
    }
  }

  function reset() {
    setVoter(null);
    setFeedback(null);
    setNis("");
  }

  /* ── Digital Pass Confirmation State ─────────────────────────── */
  if (voter) {
    const cleanNis = nis.trim();
    return (
      <div className="animate-enter rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-700" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Digital Voter Pass
            </span>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Terdata DPT
          </span>
        </div>

        <p className="mt-4 text-sm font-medium text-slate-600">
          Apakah data ini benar milik kamu?
        </p>

        <dl className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="border-b border-slate-200/70 pb-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nama Lengkap
            </dt>
            <dd className="mt-1 text-base font-bold tracking-tight text-slate-900">
              {voter.nama}
            </dd>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Kelas
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {voter.kelas}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                NIS
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold tracking-wider text-slate-900">
                {cleanNis || "-"}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={reset}
            disabled={confirming}
            className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Bukan Saya
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={confirming}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {confirming ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Memproses...
              </>
            ) : (
              <>
                Masuk Bilik Suara
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  /* ── Single-Purpose NIS Lookup Form ──────────────────────────── */
  return (
    <form
      onSubmit={handleLookup}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <label
        htmlFor="nis"
        className="mb-2.5 block text-center text-xs font-semibold uppercase tracking-wider text-slate-500"
      >
        Nomor Induk Siswa (NIS / NISN)
      </label>

      <input
        id="nis"
        name="nis"
        value={nis}
        onChange={(e) => setNis(e.target.value)}
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]*"
        required
        disabled={!isOpen || loading}
        placeholder="20240012"
        className="h-14 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] px-4 text-center font-mono text-lg font-semibold tracking-widest text-slate-900 placeholder:font-normal placeholder:tracking-widest placeholder:text-slate-400 transition-colors focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      />

      {feedback && (
        <div
          role="alert"
          className={`mt-4 flex gap-3 rounded-xl border p-3.5 text-sm ${
            feedback.tone === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {feedback.tone === "error" ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" aria-hidden="true" />
          ) : (
            <Clock className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="font-semibold">{feedback.title}</p>
            {feedback.detail && (
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                {feedback.detail}
              </p>
            )}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={!isOpen || loading || nis.trim() === ""}
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Memeriksa NIS...
          </>
        ) : (
          <>
            Periksa Identitas
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </button>

      {!isOpen && (
        <p className="mt-3.5 text-center text-xs text-slate-500">
          Formulir dinonaktifkan sementara karena bilik suara sedang ditutup.
        </p>
      )}
    </form>
  );
}
