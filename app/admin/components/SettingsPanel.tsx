"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Save,
  Settings2,
  ShieldAlert,
} from "lucide-react";

import { updateSettings } from "@/app/admin/actions/settings";
import type { ElectionSettings } from "@/src/lib/types";

type Feedback = { tone: "ok" | "error"; message: string };

function Toggle({
  checked,
  onChange,
  disabled,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled: boolean;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-4 sm:gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
          checked ? "bg-emerald-700" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block size-5 transform rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPanel({
  settings,
}: {
  settings: ElectionSettings;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(settings.is_voting_open);
  const [showLive, setShowLive] = useState(settings.show_live_count);
  const [title, setTitle] = useState(settings.election_title);
  const [pending, setPending] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function persist(
    key: string,
    patch: Parameters<typeof updateSettings>[0],
    revert?: () => void,
  ) {
    setPending(key);
    setFeedback(null);
    try {
      const result = await updateSettings(patch);
      if (result.status === "ok") {
        setFeedback({ tone: "ok", message: "Pengaturan berhasil disimpan." });
        router.refresh();
      } else {
        setFeedback({ tone: "error", message: result.message });
        revert?.();
      }
    } catch {
      setFeedback({ tone: "error", message: "Gagal menyimpan pengaturan." });
      revert?.();
    } finally {
      setPending(null);
    }
  }

  function handleOpen(value: boolean) {
    const prev = isOpen;
    setIsOpen(value);
    void persist("open", { is_voting_open: value }, () => setIsOpen(prev));
  }

  function handleLive(value: boolean) {
    const prev = showLive;
    setShowLive(value);
    void persist("live", { show_live_count: value }, () => setShowLive(prev));
  }

  function handleTitle(event: React.FormEvent) {
    event.preventDefault();
    void persist("title", { election_title: title });
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Settings2 className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pengaturan Bilik
          </p>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Kontrol Pemilihan
          </h2>
        </div>
      </div>

      <div className="space-y-3">
        <Toggle
          checked={isOpen}
          onChange={handleOpen}
          disabled={pending !== null}
          label="Status Bilik Suara"
          description={
            isOpen
              ? "Pemilih dapat mengakses halaman verifikasi dan mengirim suara."
              : "Bilik ditutup; pemilih tidak dapat masuk atau mengirim suara."
          }
        />
        <Toggle
          checked={showLive}
          onChange={handleLive}
          disabled={pending !== null}
          label="Tampilkan Hitung Langsung"
          description="Menampilkan perolehan suara sementara kepada publik."
        />

        <form
          onSubmit={handleTitle}
          className="rounded-xl border border-slate-200/80 bg-[#FAFAF9] p-4"
        >
          <label
            htmlFor="election-title"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Judul Pemilihan
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="election-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              disabled={pending !== null}
              className="h-12 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 transition-colors focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100 disabled:text-slate-400"
            />
            <button
              type="submit"
              disabled={pending !== null || title.trim() === ""}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {pending === "title" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              Simpan Judul
            </button>
          </div>
        </form>
      </div>

      {feedback && (
        <div
          role="status"
          className={`mt-4 flex items-center gap-2.5 rounded-xl border p-3.5 text-sm ${
            feedback.tone === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.tone === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
          ) : (
            <ShieldAlert className="size-4 shrink-0 text-rose-600" aria-hidden="true" />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}
    </section>
  );
}
