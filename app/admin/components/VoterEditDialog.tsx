"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, ShieldAlert, Trash2, X } from "lucide-react";

import { deleteVoter, updateVoter } from "@/app/admin/actions/voters";
import type { VoterRow } from "@/src/lib/types";

export default function VoterEditDialog({ voter }: { voter: VoterRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = loading || deleting;

  function openDialog() {
    setError(null);
    setConfirmDelete(false);
    setOpen(true);
  }

  function closeDialog() {
    if (busy) return;
    setOpen(false);
    setConfirmDelete(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const formData = new FormData(event.currentTarget);
    setLoading(true);
    setError(null);
    try {
      const result = await updateVoter(formData);
      if (result.status === "ok") {
        setOpen(false);
        router.refresh();
        return;
      }
      setError(result.message);
    } catch {
      setError("Gagal terhubung. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (busy) return;
    setDeleting(true);
    setError(null);
    try {
      const result = await deleteVoter(voter.id);
      if (result.status === "ok") {
        setOpen(false);
        router.refresh();
        return;
      }
      setError(result.message);
    } catch {
      setError("Gagal terhubung. Silakan coba lagi.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={`Edit pemilih ${voter.nama}`}
        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        <Pencil className="size-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`edit-voter-${voter.id}`}
          onClick={closeDialog}
        >
          <div
            className="animate-enter w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Data Pemilih Tetap
                </p>
                <h2
                  id={`edit-voter-${voter.id}`}
                  className="mt-0.5 text-lg font-bold tracking-tight text-slate-900"
                >
                  Edit Pemilih
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDialog}
                disabled={busy}
                aria-label="Tutup"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input type="hidden" name="id" value={voter.id} />

              {(["NIS", "Nama", "Kelas"] as const).map((fieldLabel) => {
                const name = fieldLabel.toLowerCase() as "nis" | "nama" | "kelas";
                const defaultVal = voter[name] ?? "";
                return (
                  <label key={name} className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {fieldLabel}
                    </span>
                    <input
                      name={name}
                      defaultValue={defaultVal}
                      required
                      maxLength={name === "nis" ? 40 : name === "nama" ? 120 : 60}
                      inputMode={name === "nis" ? "numeric" : undefined}
                      disabled={busy}
                      className={`h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] px-3.5 text-sm text-slate-900 transition-colors focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100 ${
                        name === "nis" ? "font-mono" : ""
                      }`}
                    />
                  </label>
                );
              })}

              <p className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                Status saat ini:{" "}
                <strong className="font-semibold text-slate-900">
                  {voter.has_voted ? "Sudah Memilih" : "Belum Memilih"}
                </strong>
                . Status suara tidak dapat diubah dari form ini.
              </p>

              {error && (
                <div
                  role="alert"
                  className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
                >
                  <ShieldAlert
                    className="mt-0.5 size-4 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <p>{error}</p>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2 sm:flex-row-reverse">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Pencil className="size-4" aria-hidden="true" />
                  )}
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={busy}
                  className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  Batal
                </button>
              </div>
            </form>

            {/* Delete Single Voter */}
            <div className="mt-4 border-t border-slate-100 pt-4">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Hapus Pemilih Ini dari DPT
                </button>
              ) : (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                  <p className="text-xs font-semibold text-rose-900">
                    Yakin hapus {voter.nama} ({voter.nis})?
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      disabled={busy}
                      className="h-9 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={busy}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      {deleting ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      )}
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
