"use server";

import { revalidatePath } from "next/cache";

import { isAdminRequest } from "@/src/lib/admin-auth";
import { supabaseAdmin } from "@/src/lib/supabase";

export type ImportResult =
  | {
      status: "ok";
      inserted: number;
      skipped: number;
      total: number;
    }
  | { status: "error"; message: string };

type ParsedVoter = { nis: string; nama: string; kelas: string };

const MAX_ROWS = 2000;

function parseCsv(text: string): {
  rows: ParsedVoter[];
  duplicates: number;
  invalid: number;
} {
  const rows: ParsedVoter[] = [];
  const seen = new Set<string>();
  let duplicates = 0;
  let invalid = 0;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const cells = line.split(",").map((cell) => cell.trim());
    if (cells.length < 3) {
      invalid += 1;
      continue;
    }

    const [nis, nama, ...rest] = cells;
    const kelas = rest.join(", ").trim();

    if (!nis || !nama || !kelas) {
      invalid += 1;
      continue;
    }

    if (nis.toLowerCase() === "nis") continue;

    if (seen.has(nis)) {
      duplicates += 1;
      continue;
    }

    seen.add(nis);
    rows.push({ nis, nama, kelas });
  }

  return { rows, duplicates, invalid };
}

export async function importVoters(text: string): Promise<ImportResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const { rows, duplicates, invalid } = parseCsv(text ?? "");

  if (rows.length === 0) {
    return {
      status: "error",
      message:
        "Tidak ada baris valid. Gunakan format: nis,nama,kelas (satu per baris).",
    };
  }

  if (rows.length > MAX_ROWS) {
    return {
      status: "error",
      message: `Maksimal ${MAX_ROWS} baris per impor.`,
    };
  }

  const nisList = rows.map((row) => row.nis);
  const { data: existing, error: existingError } = await supabaseAdmin
    .from("voters")
    .select("nis")
    .in("nis", nisList);

  if (existingError) {
    console.error("[admin/voters] Gagal cek NIS existing:", {
      code: existingError.code,
      message: existingError.message,
      details: existingError.details,
      hint: existingError.hint,
    });
    return {
      status: "error",
      message: "Gagal memeriksa data pemilih yang sudah ada.",
    };
  }

  const existingSet = new Set(
    (existing ?? []).map((row: { nis: string }) => row.nis),
  );

  const { error } = await supabaseAdmin
    .from("voters")
    .upsert(rows, { onConflict: "nis", ignoreDuplicates: true });

  if (error) {
    console.error("[admin/voters] Upsert voters gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Gagal menyimpan data pemilih." };
  }

  const skipped = existingSet.size + duplicates + invalid;

  revalidatePath("/admin");

  return {
    status: "ok",
    inserted: rows.length - existingSet.size,
    skipped,
    total: rows.length,
  };
}

export type UpdateVoterResult =
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function updateVoter(
  formData: FormData,
): Promise<UpdateVoterResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const nis = String(formData.get("nis") ?? "").trim();
  const nama = String(formData.get("nama") ?? "").trim();
  const kelas = String(formData.get("kelas") ?? "").trim();

  if (!UUID_RE.test(id)) {
    return { status: "error", message: "Data pemilih tidak valid." };
  }
  if (!nis || !nama || !kelas) {
    return { status: "error", message: "NIS, nama, dan kelas wajib diisi." };
  }
  if (nis.length > 40 || nama.length > 120 || kelas.length > 60) {
    return { status: "error", message: "Panjang data melebihi batas." };
  }

  const { error } = await supabaseAdmin
    .from("voters")
    .update({ nis, nama, kelas })
    .eq("id", id);

  if (error) {
    console.error("[admin/voters] Update voter gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    if (error.code === "23505") {
      return {
        status: "error",
        message: `NIS ${nis} sudah dipakai pemilih lain.`,
      };
    }
    return { status: "error", message: "Gagal memperbarui data pemilih." };
  }

  revalidatePath("/admin");
  return { status: "ok", message: "Data pemilih berhasil diperbarui." };
}

export type DeleteVoterResult =
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

export async function deleteVoter(voterId: string): Promise<DeleteVoterResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const id = voterId.trim();
  if (!UUID_RE.test(id)) {
    return { status: "error", message: "Data pemilih tidak valid." };
  }

  const { error } = await supabaseAdmin.from("voters").delete().eq("id", id);

  if (error) {
    console.error("[admin/voters] Hapus voter gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Gagal menghapus data pemilih." };
  }

  revalidatePath("/");
  revalidatePath("/bilik-suara");
  revalidatePath("/admin");
  return { status: "ok", message: "Pemilih berhasil dihapus dari DPT." };
}

export async function deleteAllVoters(): Promise<DeleteVoterResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const { error } = await supabaseAdmin
    .from("voters")
    .delete()
    .not("id", "is", null);

  if (error) {
    console.error("[admin/voters] Hapus seluruh DPT gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return {
      status: "error",
      message: "Gagal menghapus seluruh daftar pemilih.",
    };
  }

  revalidatePath("/");
  revalidatePath("/bilik-suara");
  revalidatePath("/admin");
  return {
    status: "ok",
    message: "Seluruh daftar pemilih (DPT) berhasil dihapus.",
  };
}

