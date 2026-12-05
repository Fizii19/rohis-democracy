import { Suspense } from "react";
import Link from "next/link";
import { Home, ShieldCheck } from "lucide-react";

import RohisIcon from "@/app/components/RohisIcon";
import { formatWaktu } from "@/src/lib/rate-limit";

type SearchParams = Promise<{ at?: string | string[] }>;

async function ThankYouContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawAt = Array.isArray(params.at) ? params.at[0] : params.at;

  return (
    <div className="animate-enter w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Receipt Header */}
      <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
        <div className="animate-check-circle flex size-16 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-8"
            aria-hidden="true"
          >
            <path
              d="M5 13l4.5 4.5L19 7"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-check-path"
            />
          </svg>
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Bukti Partisipasi Digital
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Terima Kasih!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Suaramu telah berhasil direkam secara anonim ke dalam kotak suara
          digital.
        </p>
      </div>

      {/* Perforated Receipt Divider */}
      <div className="relative border-t border-dashed border-slate-200">
        <span
          className="absolute -left-2.5 -top-2.5 size-5 rounded-full border border-slate-200/80 bg-[#FAFAF9]"
          aria-hidden="true"
        />
        <span
          className="absolute -right-2.5 -top-2.5 size-5 rounded-full border border-slate-200/80 bg-[#FAFAF9]"
          aria-hidden="true"
        />
      </div>

      {/* Receipt Metadata */}
      <div className="px-6 py-5">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status Suara
            </dt>
            <dd className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Sah &amp; Rahasia
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Waktu Tercatat
            </dt>
            <dd className="text-right font-mono text-xs font-semibold text-slate-900">
              {rawAt ? formatWaktu(rawAt) : "Baru saja"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Penyelenggara
            </dt>
            <dd className="text-xs font-semibold text-slate-700">
              Rohis SMKN 1 Banjar
            </dd>
          </div>
        </dl>

        <Link
          href="/"
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
        >
          <Home className="size-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

function ThankYouSkeleton() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mx-auto size-16 animate-pulse rounded-full bg-slate-200" />
      <div className="mx-auto mt-5 h-3 w-36 animate-pulse rounded bg-slate-200" />
      <div className="mx-auto mt-2 h-6 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 space-y-3 border-t border-dashed border-slate-200 pt-5">
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-12 w-full animate-pulse rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[#FAFAF9] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-md items-center gap-2.5 px-4 py-3.5">
          <span
            className="flex size-8 items-center justify-center rounded-lg bg-emerald-700 text-white"
            aria-hidden="true"
          >
            <RohisIcon className="size-4" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Rohis SMKN 1 Banjar
            </p>
            <p className="text-sm font-bold tracking-tight text-slate-900">
              Pemilihan Ketua Rohis
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Suspense fallback={<ThankYouSkeleton />}>
          <ThankYouContent searchParams={searchParams} />
        </Suspense>
      </main>

      <footer className="border-t border-slate-200/80 py-4 text-center">
        <p className="text-xs text-slate-500">
          Sesi pemilih telah otomatis ditutup demi menjaga kerahasiaan suara.
        </p>
      </footer>
    </div>
  );
}
