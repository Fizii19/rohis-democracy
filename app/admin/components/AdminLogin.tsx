"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, LogIn, ShieldAlert } from "lucide-react";

import { loginAdmin } from "@/app/admin/actions/auth";
import RohisIcon from "@/app/components/RohisIcon";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await loginAdmin(password);
      if (result.status === "ok") {
        setPassword("");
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

  return (
    <div className="min-h-[100dvh] bg-[#FAFAF9] text-slate-900">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-4 py-6 sm:py-8">
        <header className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2.5">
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
                Panel Panitia
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
            <Lock className="size-3" aria-hidden="true" />
            Admin Gate
          </span>
        </header>

        <main className="my-auto py-8">
          <div className="mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Akses Terbatas
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Masuk ke Panel Admin
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Masukkan kata sandi panitia untuk mengelola bilik suara, DPT, dan
              kandidat.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
          >
            <label
              htmlFor="admin-password"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Password Admin
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              disabled={loading}
              placeholder="Masukkan kata sandi"
              className="h-12 w-full rounded-xl border border-slate-200 bg-[#FAFAF9] px-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:cursor-not-allowed disabled:bg-slate-100"
            />

            {error && (
              <div
                role="alert"
                className="mt-4 flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
              >
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || password === ""}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Memeriksa...
                </>
              ) : (
                <>
                  <LogIn className="size-4" aria-hidden="true" />
                  Masuk Panel Admin
                </>
              )}
            </button>
          </form>
        </main>

        <footer className="border-t border-slate-200/80 pt-4 text-center">
          <p className="text-xs text-slate-500">
            Sistem Pemilihan Ketua Rohis SMKN 1 Banjar
          </p>
        </footer>
      </div>
    </div>
  );
}
