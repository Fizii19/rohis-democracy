"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldAlert, X } from "lucide-react";

type DangerConfirmProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  bullets: string[];
  confirmKeyword: string;
  confirmLabel: string;
  loading: boolean;
  error: string | null;
  onConfirm: () => void;
};

function DangerConfirmDialogContent({
  onClose,
  title,
  subtitle,
  bullets,
  confirmKeyword,
  confirmLabel,
  loading,
  error,
  onConfirm,
}: Omit<DangerConfirmProps, "open">) {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [loading, onClose]);

  const isMatched = typed.trim().toUpperCase() === confirmKeyword;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="danger-modal-title"
      onClick={() => !loading && onClose()}
    >
      <div
        className="animate-enter-up w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl sm:animate-enter sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                Konfirmasi Tindakan
              </p>
              <h3
                id="danger-modal-title"
                className="mt-0.5 text-base font-bold tracking-tight text-slate-900"
              >
                {title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Tutup"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-600">{subtitle}</p>

        <ul className="mt-3 space-y-1.5 rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5 text-xs text-rose-900">
          {bullets.map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-rose-600" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Ketik{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-rose-700">
              {confirmKeyword}
            </code>{" "}
            untuk melanjutkan
          </span>
          <input
            type="text"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            disabled={loading}
            autoComplete="off"
            placeholder={confirmKeyword}
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] px-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-600/15 disabled:bg-slate-100"
          />
        </label>

        {error && (
          <div
            role="alert"
            className="mt-3 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-rose-600" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || !isMatched}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DangerConfirmDialog(props: DangerConfirmProps) {
  if (!props.open) return null;
  const { open: _open, ...rest } = props;
  void _open;
  return <DangerConfirmDialogContent {...rest} />;
}
