"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronRight,
  Menu,
  Settings2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import LogoutButton from "@/app/admin/components/LogoutButton";
import RefreshButton from "@/app/admin/components/RefreshButton";
import RohisIcon from "@/app/components/RohisIcon";

export type AdminTabId = "ringkasan" | "kontrol" | "pemilih" | "kandidat";

const ADMIN_TABS: {
  id: AdminTabId;
  label: string;
  description: string;
}[] = [
  {
    id: "ringkasan",
    label: "Ringkasan & Real Count",
    description: "Partisipasi DPT & perolehan suara",
  },
  {
    id: "kontrol",
    label: "Kontrol Bilik",
    description: "Buka/tutup bilik & judul pemilihan",
  },
  {
    id: "pemilih",
    label: "Data Pemilih (DPT)",
    description: "Impor CSV, cari, & edit pemilih",
  },
  {
    id: "kandidat",
    label: "Tim Kandidat",
    description: "Kelola paket 3 anggota tim",
  },
];

function TabIcon({ id }: { id: AdminTabId }) {
  switch (id) {
    case "ringkasan":
      return <BarChart3 className="size-4 shrink-0" aria-hidden="true" />;
    case "kontrol":
      return <Settings2 className="size-4 shrink-0" aria-hidden="true" />;
    case "pemilih":
      return <Users className="size-4 shrink-0" aria-hidden="true" />;
    case "kandidat":
      return <UserPlus className="size-4 shrink-0" aria-hidden="true" />;
  }
}

export default function AdminShell({
  activeTab,
  isVotingOpen,
  electionTitle,
  children,
}: {
  activeTab: AdminTabId;
  isVotingOpen: boolean;
  electionTitle: string;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const currentTab =
    ADMIN_TABS.find((tab) => tab.id === activeTab) ?? ADMIN_TABS[0]!;

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#FAFAF9] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-drawer"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 md:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <span
              className="hidden size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white sm:flex"
              aria-hidden="true"
            >
              <RohisIcon className="size-4" />
            </span>

            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Rohis SMKN 1 Banjar
              </p>
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                Panel Panitia
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${
                isVotingOpen
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isVotingOpen ? "bg-emerald-600" : "bg-rose-600"
                }`}
                aria-hidden="true"
              />
              <span className="sm:hidden">
                {isVotingOpen ? "Dibuka" : "Ditutup"}
              </span>
              <span className="hidden sm:inline">
                {isVotingOpen ? "Bilik Dibuka" : "Bilik Ditutup"}
              </span>
            </span>
            <RefreshButton />
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Admin"
          id="admin-mobile-drawer"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />

          <aside className="animate-enter relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200/80 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white"
                  aria-hidden="true"
                >
                  <RohisIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Rohis SMKN 1 Banjar
                  </p>
                  <p className="truncate text-sm font-bold text-slate-900">
                    Menu Panitia
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-slate-100 bg-[#FAFAF9] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pemilihan Aktif
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900">
                {electionTitle}
              </p>
            </div>

            <nav aria-label="Navigasi Panel Admin" className="flex-1 space-y-1 p-3">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const href =
                  tab.id === "ringkasan" ? "/admin" : `/admin?tab=${tab.id}`;
                return (
                  <Link
                    key={tab.id}
                    href={href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 transition-colors ${
                      isActive
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <TabIcon id={tab.id} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {tab.label}
                        </p>
                        <p
                          className={`truncate text-[11px] ${
                            isActive ? "text-emerald-100" : "text-slate-500"
                          }`}
                        >
                          {tab.description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`size-4 shrink-0 ${
                        isActive ? "text-white/80" : "text-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-7">
        {/* Election Heading */}
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Dasbor Pemilihan
          </p>
          <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {electionTitle}
          </h1>
        </div>

        {/* Mobile Active Tab Bar (triggers Hamburger Drawer) */}
        <div className="mb-5 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-left shadow-xs transition-colors hover:bg-slate-50"
          >
            <div className="flex min-w-0 items-center gap-2.5 text-emerald-700">
              <TabIcon id={currentTab.id} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Menu Aktif
                </p>
                <p className="truncate text-sm font-bold text-slate-900">
                  {currentTab.label}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
              <Menu className="size-3.5" aria-hidden="true" />
              Ganti Tab
            </span>
          </button>
        </div>

        {/* Desktop Tab Navigation */}
        <nav
          aria-label="Navigasi Dasbor Admin"
          className="mb-6 hidden gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs md:flex"
        >
          {ADMIN_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const href =
              tab.id === "ringkasan" ? "/admin" : `/admin?tab=${tab.id}`;
            return (
              <Link
                key={tab.id}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <TabIcon id={tab.id} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="min-w-0">{children}</div>
      </main>
    </div>
  );
}
