"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, ShieldAlert } from "lucide-react";

import {
  resetVotingResults,
  type ResetVotesResult,
} from "@/app/admin/actions/settings";
import DangerConfirmDialog from "@/app/admin/components/DangerConfirmDialog";

export default function ResetVotesControl({
  totalVotes,
  votedCount,
}: {
  totalVotes: number;
  votedCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ResetVotesResult | null>(null);

  async function handleConfirm() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await resetVotingResults();
      if (result.status === "ok") {
        setOpen(false);
        setFeedback(result);
        router.refresh();
      } else {
        setError(result.message);
      }
    } catch {
      setError("Gagal terhubung. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-rose-200/80 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
              Reset Pemilihan
            </p>
            <h2 className="mt-0.5 text-base font-bold tracking-tight text-slate-900">
              Reset Hasil Voting
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Menghapus seluruh suara masuk ({totalVotes} suara) dan mengembalikan
              status {votedCount} pemilih menjadi belum memilih. Data DPT dan
              kandidat tetap tersimpan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setFeedback(null);
              setOpen(true);
            }}
            disabled={totalVotes === 0 && votedCount === 0}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset Hasil Voting
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2.5 rounded-xl border p-3 text-sm ${
              feedback.status === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {feedback.status === "ok" ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <ShieldAlert className="size-4 shrink-0 text-rose-600" aria-hidden="true" />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>
        )}
      </section>

      <DangerConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reset Seluruh Hasil Voting?"
        subtitle="Tindakan ini akan mengosongkan kotak suara dan memulai penghitungan ulang dari nol."
        bullets={[
          `${totalVotes} suara pada tabel hasil voting akan dihapus permanen.`,
          `${votedCount} pemilih yang sudah memilih akan direset ke status Belum Memilih.`,
          "Daftar Pemilih (DPT) dan Tim Kandidat tidak akan dihapus.",
        ]}
        confirmKeyword="RESET"
        confirmLabel="Ya, Reset"
        loading={loading}
        error={error}
        onConfirm={handleConfirm}
      />
    </>
  );
}
