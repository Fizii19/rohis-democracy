"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Pencil,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";

import {
  createCandidate,
  deleteCandidate,
  updateCandidate,
  type CandidateResult,
} from "@/app/admin/actions/candidates";
import type { CandidateWithVotes } from "@/src/lib/types";

type Feedback = CandidateResult | null;

function MemberSection({
  title,
  hint,
  namaName,
  kelasName,
  fotoName,
  urlName,
  disabled,
  defaultNama = "",
  defaultKelas = "",
  defaultUrl = "",
}: {
  title: string;
  hint: string;
  namaName: string;
  kelasName: string;
  fotoName: string;
  urlName: string;
  disabled: boolean;
  defaultNama?: string;
  defaultKelas?: string;
  defaultUrl?: string;
}) {
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 max-w-full space-y-3 overflow-hidden rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-3.5 sm:p-4"
    >
      <legend className="max-w-full truncate rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80">
        {title} <span className="font-normal text-slate-500">({hint})</span>
      </legend>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <input
          name={namaName}
          required
          defaultValue={defaultNama}
          placeholder="Nama lengkap"
          className="h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 sm:col-span-2"
        />
        <input
          name={kelasName}
          required
          defaultValue={defaultKelas}
          placeholder="Kelas (cth: XI IPA 1)"
          className="h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
        />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Upload Foto
          </span>
          <input
            name={fotoName}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="block w-full max-w-full rounded-xl border border-slate-200 bg-white p-1.5 text-xs text-slate-600 file:mr-2.5 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
        </label>
        <label className="block min-w-0">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            atau URL Foto
          </span>
          <input
            name={urlName}
            type="url"
            defaultValue={defaultUrl}
            placeholder="https://..."
            className="h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
          />
        </label>
      </div>
    </fieldset>
  );
}

export default function CandidateManager({
  candidates,
}: {
  candidates: CandidateWithVotes[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<CandidateWithVotes | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const formData = new FormData(event.currentTarget);
    setLoading(true);
    setFeedback(null);
    try {
      const result = editing
        ? await updateCandidate(formData)
        : await createCandidate(formData);
      setFeedback(result);
      if (result.status === "ok") {
        setEditing(null);
        formRef.current?.reset();
        router.refresh();
      }
    } catch {
      setFeedback({
        status: "error",
        message: "Gagal terhubung. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(candidate: CandidateWithVotes) {
    setEditing(candidate);
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleCancelEdit() {
    if (loading) return;
    setEditing(null);
    setFeedback(null);
  }

  async function handleDelete(id: string, nama: string) {
    if (deletingId) return;
    if (!window.confirm(`Hapus tim ${nama}? Suara terkait juga dihapus.`)) {
      return;
    }

    setDeletingId(id);
    setFeedback(null);
    try {
      const result = await deleteCandidate(id);
      setFeedback(result);
      if (result.status === "ok") {
        if (editing?.id === id) setEditing(null);
        router.refresh();
      }
    } catch {
      setFeedback({
        status: "error",
        message: "Gagal terhubung. Silakan coba lagi.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Form Column */}
      <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <UserPlus className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Form Paket Tim
            </p>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              {editing
                ? `Edit Tim Nomor ${String(editing.nomor_urut).padStart(2, "0")}`
                : "Tambah Tim Kandidat Baru"}
            </h2>
          </div>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-slate-600">
          Setiap nomor urut terdiri dari 3 anggota: 2 siswa kelas XI (Ketua Tim
          &amp; Anggota 2) serta 1 siswa kelas X (Anggota 3).
        </p>

        {editing && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
            <span className="flex items-center gap-2">
              <Pencil className="size-4 shrink-0 text-amber-700" aria-hidden="true" />
              Sedang mengedit Tim No. {String(editing.nomor_urut).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100/50 disabled:opacity-50"
            >
              <X className="size-3.5" aria-hidden="true" />
              Batal
            </button>
          </div>
        )}

        <form
          key={editing?.id ?? "new"}
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <label className="block sm:max-w-[180px]">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nomor Urut Tim
            </span>
            <input
              name="nomor_urut"
              type="number"
              min={1}
              max={999}
              required
              defaultValue={editing?.nomor_urut ?? ""}
              disabled={loading}
              className="h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] px-3.5 font-mono text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100"
            />
          </label>

          <MemberSection
            title="Anggota 1 · Ketua Tim"
            hint="Kelas XI"
            namaName="nama_kandidat"
            kelasName="kelas"
            fotoName="foto"
            urlName="foto_url"
            disabled={loading}
            defaultNama={editing?.nama_kandidat}
            defaultKelas={editing?.kelas}
            defaultUrl={editing?.foto_url ?? ""}
          />
          <MemberSection
            title="Anggota 2"
            hint="Kelas XI"
            namaName="anggota_2_nama"
            kelasName="anggota_2_kelas"
            fotoName="anggota_2_foto"
            urlName="anggota_2_foto_url"
            disabled={loading}
            defaultNama={editing?.anggota_2_nama}
            defaultKelas={editing?.anggota_2_kelas}
            defaultUrl={editing?.anggota_2_foto_url ?? ""}
          />
          <MemberSection
            title="Anggota 3"
            hint="Kelas X"
            namaName="anggota_3_nama"
            kelasName="anggota_3_kelas"
            fotoName="anggota_3_foto"
            urlName="anggota_3_foto_url"
            disabled={loading}
            defaultNama={editing?.anggota_3_nama}
            defaultKelas={editing?.anggota_3_kelas}
            defaultUrl={editing?.anggota_3_foto_url ?? ""}
          />

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Visi Tim
            </span>
            <textarea
              name="visi"
              rows={2}
              required
              defaultValue={editing?.visi ?? ""}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-[#FAFAF9] p-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Misi &amp; Program Kerja
            </span>
            <textarea
              name="misi"
              rows={4}
              required
              defaultValue={editing?.misi ?? ""}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-[#FAFAF9] p-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100"
            />
          </label>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : editing ? (
                <Pencil className="size-4" aria-hidden="true" />
              ) : (
                <ImagePlus className="size-4" aria-hidden="true" />
              )}
              {editing ? "Simpan Perubahan" : "Tambah Tim Kandidat"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>

        {feedback && (
          <div
            role="status"
            className={`mt-4 flex gap-2.5 rounded-xl border p-3.5 text-sm ${
              feedback.status === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {feedback.status === "ok" ? (
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
            )}
            <p className="font-medium">{feedback.message}</p>
          </div>
        )}
      </section>

      {/* Existing Teams List Column */}
      <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Daftar Terdaftar
            </p>
            <h2 className="text-base font-bold tracking-tight text-slate-900">
              Tim Kandidat ({candidates.length})
            </h2>
          </div>
        </div>

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
          {candidates.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              Belum ada tim kandidat yang ditambahkan.
            </p>
          ) : (
            candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="flex items-start justify-between gap-3 p-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="inline-flex shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {String(candidate.nomor_urut).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {candidate.nama_kandidat}{" "}
                      <span className="font-normal text-slate-500">
                        ({candidate.kelas})
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {candidate.anggota_2_nama} &middot;{" "}
                      {candidate.anggota_3_nama}
                    </p>
                    <p className="mt-1.5 inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {candidate.total_votes} suara
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(candidate)}
                    disabled={loading}
                    aria-label={`Edit tim nomor ${candidate.nomor_urut}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(candidate.id, candidate.nama_kandidat)
                    }
                    disabled={deletingId !== null || loading}
                    aria-label={`Hapus tim nomor ${candidate.nomor_urut}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                  >
                    {deletingId === candidate.id ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
