"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export default function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
      aria-label="Muat ulang data"
      className="inline-flex size-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-3"
    >
      <RefreshCw
        className={`size-3.5 ${isPending ? "animate-spin" : ""}`}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">
        {isPending ? "Memuat..." : "Muat Ulang"}
      </span>
    </button>
  );
}
