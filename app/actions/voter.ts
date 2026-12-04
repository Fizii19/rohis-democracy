"use server";

import { cookies, headers } from "next/headers";

import { checkRateLimit } from "@/src/lib/rate-limit";
import { supabaseAdmin } from "@/src/lib/supabase";
import {
  VOTER_COOKIE,
  signVoterSession,
} from "@/src/lib/session";
import type { ElectionSettings } from "@/src/lib/types";

export type LookupResult =
  | { status: "ok"; voter: { id: string; nama: string; kelas: string } }
  | { status: "not_found" }
  | { status: "already_voted"; voted_at: string | null }
  | { status: "closed" }
  | { status: "rate_limited" }
  | { status: "error"; message: string };

export type ConfirmResult =
  | { status: "ok" }
  | { status: "already_voted"; voted_at: string | null }
  | { status: "closed" }
  | { status: "error"; message: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getClientKey(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headerList.get("x-real-ip") ?? "unknown";
}

async function getSettings(): Promise<ElectionSettings | null> {
  const { data, error } = await supabaseAdmin
    .from("settings")
    .select("is_voting_open, show_live_count, election_title")
    .eq("id", 1)
    .single();

  if (error || !data) {
    if (error) {
      console.error("[voter] Gagal memuat settings:", {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
    }
    return null;
  }
  return data as ElectionSettings;
}

export async function lookupNis(rawNis: string): Promise<LookupResult> {
  const nis = rawNis.trim();

  if (!nis || nis.length > 40) {
    return { status: "not_found" };
  }

  const clientKey = await getClientKey();
  if (!checkRateLimit(`lookup:${clientKey}`, 8, 60_000)) {
    return { status: "rate_limited" };
  }

  const settings = await getSettings();
  if (!settings) {
    return { status: "error", message: "Gagal memuat pengaturan pemilihan." };
  }
  if (!settings.is_voting_open) {
    return { status: "closed" };
  }

  const { data, error } = await supabaseAdmin
    .from("voters")
    .select("id, nama, kelas, has_voted, voted_at")
    .eq("nis", nis)
    .maybeSingle();

  if (error) {
    console.error("[voter] Query NIS gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Terjadi kesalahan saat memeriksa NIS." };
  }
  if (!data) {
    return { status: "not_found" };
  }

  if (data.has_voted) {
    return { status: "already_voted", voted_at: data.voted_at ?? null };
  }

  return {
    status: "ok",
    voter: { id: data.id, nama: data.nama, kelas: data.kelas },
  };
}

export async function confirmVoter(voterId: string): Promise<ConfirmResult> {
  if (!UUID_RE.test(voterId)) {
    return { status: "error", message: "Data pemilih tidak valid." };
  }

  const settings = await getSettings();
  if (!settings) {
    return { status: "error", message: "Gagal memuat pengaturan pemilihan." };
  }
  if (!settings.is_voting_open) {
    return { status: "closed" };
  }

  const { data, error } = await supabaseAdmin
    .from("voters")
    .select("id, has_voted, voted_at")
    .eq("id", voterId)
    .maybeSingle();

  if (error) {
    console.error("[voter] Verifikasi pemilih gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Terjadi kesalahan saat memverifikasi." };
  }
  if (!data) {
    return { status: "error", message: "Data pemilih tidak ditemukan." };
  }
  if (data.has_voted) {
    return { status: "already_voted", voted_at: data.voted_at ?? null };
  }

  const token = await signVoterSession(data.id);
  const cookieStore = await cookies();
  cookieStore.set(VOTER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 2,
  });

  return { status: "ok" };
}
