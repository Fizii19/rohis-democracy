"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ShieldAlert, Trash2 } from "lucide-react";

import {
  deleteAllVoters,
  type DeleteVoterResult,
} from "@/app/admin/actions/voters";
import DangerConfirmDialog from "@/app/admin/components/DangerConfirmDialog";

export default function DeleteAllVotersButton({
  totalVoters,
}: {
  totalVoters: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<DeleteVoterResult | null>(null);

  async function handleConfirm() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await deleteAllVoters();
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
      <div className="flex flex-col items-stretch gap-2 sm:items-end">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setFeedback(null);
            setOpen(true);
          }}
          disabled={totalVoters === 0}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          Hapus Semua DPT
        </button>

        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              feedback.status === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {feedback.status === "ok" ? (
              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <ShieldAlert className="size-3.5 shrink-0 text-rose-600" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>

      <DangerConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hapus Seluruh Daftar Pemilih?"
        subtitle="Semua data siswa yang terdaftar pada DPT saat ini akan dihapus permanen dari database."
        bullets={[
          `${totalVoters} data pemilih (NIS, nama, kelas, dan status memilih) akan dihapus.`,
          "Pemilih tidak akan bisa login menggunakan NIS sampai Anda mengimpor ulang DPT.",
          "Data suara anonim yang sudah masuk tidak ikut terhapus (gunakan Reset Hasil Voting jika ingin mereset suara).",
        ]}
        confirmKeyword="HAPUS"
        confirmLabel="Ya, Hapus DPT"
        loading={loading}
        error={error}
        onConfirm={handleConfirm}
      />
    </>
  );
}
