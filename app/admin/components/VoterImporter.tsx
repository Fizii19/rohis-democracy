"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react";

import {
  importVoters,
  type ImportResult,
} from "@/app/admin/actions/voters";

const SAMPLE = "20240001,Ahmad Fauzi,XII IPA 1\n20240002,Siti Aisyah,XI IPS 2";

export default function VoterImporter() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<ImportResult | null>(null);

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setText(String(reader.result ?? ""));
      setFeedback(null);
    };
    reader.readAsText(file);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (loading || text.trim() === "") return;

    setLoading(true);
    setFeedback(null);
    try {
      const result = await importVoters(text);
      setFeedback(result);
      if (result.status === "ok") {
        setText("");
        if (fileRef.current) fileRef.current.value = "";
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

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Upload className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Impor Massal
          </p>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Tambah Data Pemilih (CSV)
          </h2>
        </div>
      </div>

      <p className="mb-3 text-xs leading-relaxed text-slate-600">
        Gunakan format{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
          nis,nama,kelas
        </code>{" "}
        satu baris per siswa. NIS yang sudah terdaftar akan dilewati otomatis.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          disabled={loading}
          placeholder={SAMPLE}
          className="w-full rounded-xl border border-slate-200 bg-[#FAFAF9] p-3.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100 disabled:text-slate-400"
        />

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50">
            <FileText className="size-4 text-slate-500" aria-hidden="true" />
            Pilih File CSV
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={handleFile}
              disabled={loading}
              className="sr-only"
            />
          </label>

          <button
            type="submit"
            disabled={loading || text.trim() === ""}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="size-4" aria-hidden="true" />
            )}
            Impor Pemilih
          </button>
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
          <p className="font-medium">
            {feedback.status === "ok"
              ? `Berhasil: ${feedback.inserted} pemilih baru ditambahkan, ${feedback.skipped} dilewati.`
              : feedback.message}
          </p>
        </div>
      )}
    </section>
  );
}
