"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  X,
} from "lucide-react";

import { submitVote } from "@/app/actions/vote";
import type { Candidate } from "@/src/lib/types";

type TeamMember = {
  role: string;
  nama: string;
  kelas: string;
  foto: string | null;
};

function formatNomorUrut(num: number): string {
  return String(num).padStart(2, "0");
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function getMembers(candidate: Candidate): TeamMember[] {
  return [
    {
      role: "Ketua Tim",
      nama: candidate.nama_kandidat,
      kelas: candidate.kelas,
      foto: candidate.foto_url,
    },
    {
      role: "Anggota XI",
      nama: candidate.anggota_2_nama,
      kelas: candidate.anggota_2_kelas,
      foto: candidate.anggota_2_foto_url,
    },
    {
      role: "Anggota X",
      nama: candidate.anggota_3_nama,
      kelas: candidate.anggota_3_kelas,
      foto: candidate.anggota_3_foto_url,
    },
  ].filter((m) => m.nama && m.nama.trim() !== "");
}

function MemberPhoto({
  foto,
  nama,
  variant = "compact",
}: {
  foto: string | null;
  nama: string;
  variant?: "featured" | "compact" | "modal";
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(foto && !failed);
  const initials = getInitials(nama);

  if (variant === "featured") {
    return (
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
        {showImage ? (
          <Image
            src={foto!}
            alt={`Foto ${nama}`}
            fill
            unoptimized
            sizes="(min-width: 1024px) 300px, 90vw"
            className="object-cover object-top"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center bg-slate-100 text-slate-600">
            <span className="text-3xl font-bold tracking-tight text-slate-700">
              {initials}
            </span>
          </div>
        )}
      </div>
    );
  }

  const sizeClass = variant === "modal" ? "size-11" : "size-10";

  return (
    <div
      className={`relative ${sizeClass} shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100`}
    >
      {showImage ? (
        <Image
          src={foto!}
          alt={`Foto ${nama}`}
          fill
          unoptimized
          sizes="44px"
          className="object-cover object-top"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-slate-100 text-xs font-bold tracking-tight text-slate-700">
          {initials}
        </div>
      )}
    </div>
  );
}

export default function BallotGrid({ candidates }: { candidates: Candidate[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [expandedMisi, setExpandedMisi] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) setSelected(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, submitting]);

  function openModal(c: Candidate) {
    setError(null);
    setSelected(c);
  }

  function closeModal() {
    if (submitting) return;
    setSelected(null);
    setError(null);
  }

  function toggleMisi(id: string) {
    setExpandedMisi((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleConfirm() {
    if (!selected || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitVote(selected.id);
      if (result.status === "ok") {
        router.replace(`/terima-kasih?at=${encodeURIComponent(result.receipt)}`);
        return;
      }
      setError(result.message);
    } catch {
      setError("Gagal terhubung. Periksa koneksi lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (candidates.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Belum ada tim kandidat yang terdaftar.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        {candidates.map((candidate) => {
          const nomor = formatNomorUrut(candidate.nomor_urut);
          const isMisiOpen = Boolean(expandedMisi[candidate.id]);

          return (
            <article
              key={candidate.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
            >
              {/* Editorial Card Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 pb-4 pt-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-2xl font-bold leading-none tracking-tight text-amber-700 tabular-nums">
                    {nomor}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Tim Kandidat
                    </p>
                    <p className="text-xs text-slate-500">Paket 3 Anggota</p>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col gap-5 p-5">
                {/* Member 1 — Ketua Tim (Featured) */}
                <div>
                  <MemberPhoto
                    foto={candidate.foto_url}
                    nama={candidate.nama_kandidat}
                    variant="featured"
                  />
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                        Ketua Tim
                      </p>
                      <h2 className="mt-0.5 text-base font-bold leading-snug tracking-tight text-slate-900">
                        {candidate.nama_kandidat}
                      </h2>
                    </div>
                    <span className="mt-0.5 shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {candidate.kelas}
                    </span>
                  </div>
                </div>

                {/* Members 2 & 3 — Side-by-Side Roster */}
                <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-2.5">
                    <MemberPhoto
                      foto={candidate.anggota_2_foto_url}
                      nama={candidate.anggota_2_nama}
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Anggota
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
                        {candidate.anggota_2_nama}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {candidate.anggota_2_kelas}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-2.5">
                    <MemberPhoto
                      foto={candidate.anggota_3_foto_url}
                      nama={candidate.anggota_3_nama}
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Anggota
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-slate-900">
                        {candidate.anggota_3_nama}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {candidate.anggota_3_kelas}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Visi Blockquote */}
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visi
                  </p>
                  <blockquote className="mt-2 border-l-2 border-emerald-700/40 pl-3 text-sm leading-relaxed text-slate-700">
                    &ldquo;{candidate.visi}&rdquo;
                  </blockquote>
                </div>

                {/* Misi In-Card Smooth Accordion */}
                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => toggleMisi(candidate.id)}
                    aria-expanded={isMisiOpen}
                    aria-controls={`misi-panel-${candidate.id}`}
                    className="flex min-h-10 w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <span>Lihat Misi &amp; Program</span>
                    <ChevronDown
                      className={`size-4 text-slate-500 transition-transform duration-200 ${
                        isMisiOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id={`misi-panel-${candidate.id}`}
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isMisiOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="mt-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-3.5">
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Misi &amp; Program Kerja
                        </p>
                        <p className="whitespace-pre-line text-xs leading-relaxed text-slate-700">
                          {candidate.misi}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Card Footer */}
              <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                <button
                  type="button"
                  onClick={() => openModal(candidate)}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  Pilih Tim {nomor}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={closeModal}
        >
          <div
            className="animate-enter-up w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl sm:animate-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-lg font-bold leading-none text-amber-700 tabular-nums">
                  {formatNomorUrut(selected.nomor_urut)}
                </span>
                <div>
                  <h2
                    id="modal-title"
                    className="text-base font-bold tracking-tight text-slate-900"
                  >
                    Konfirmasi Pilihanmu
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tim Kandidat Nomor Urut {formatNomorUrut(selected.nomor_urut)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Tutup"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* 3-Member Summary */}
            <div className="px-5 py-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Susunan Tim Terpilih
              </p>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/50">
                {getMembers(selected).map((member, index) => (
                  <li key={index} className="flex items-center gap-3 p-3">
                    <MemberPhoto
                      foto={member.foto}
                      nama={member.nama}
                      variant="modal"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {member.role}
                      </p>
                      <p className="truncate text-sm font-bold text-slate-900">
                        {member.nama}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-600">
                      {member.kelas}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  Pastikan pilihan sudah benar. Suara yang dikirim bersifat final dan
                  tidak dapat diubah kembali.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                >
                  {error}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={submitting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Mengirim...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Kirim Suara Sekarang
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
