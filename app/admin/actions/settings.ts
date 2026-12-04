"use server";

import { revalidatePath } from "next/cache";

import { isAdminRequest } from "@/src/lib/admin-auth";
import { supabaseAdmin } from "@/src/lib/supabase";

export type SettingsResult =
  | { status: "ok" }
  | { status: "error"; message: string };

export type SettingsInput = {
  is_voting_open?: boolean;
  show_live_count?: boolean;
  election_title?: string;
};

export async function updateSettings(
  input: SettingsInput,
): Promise<SettingsResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const patch: SettingsInput = {};

  if (typeof input.is_voting_open === "boolean") {
    patch.is_voting_open = input.is_voting_open;
  }
  if (typeof input.show_live_count === "boolean") {
    patch.show_live_count = input.show_live_count;
  }
  if (typeof input.election_title === "string") {
    const title = input.election_title.trim();
    if (!title) {
      return { status: "error", message: "Judul pemilihan tidak boleh kosong." };
    }
    if (title.length > 120) {
      return { status: "error", message: "Judul pemilihan terlalu panjang." };
    }
    patch.election_title = title;
  }

  if (Object.keys(patch).length === 0) {
    return { status: "error", message: "Tidak ada perubahan untuk disimpan." };
  }

  const { error } = await supabaseAdmin
    .from("settings")
    .update(patch)
    .eq("id", 1);

  if (error) {
    console.error("[admin/settings] Gagal update settings:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Gagal menyimpan pengaturan." };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return { status: "ok" };
}
