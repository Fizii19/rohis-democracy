"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { isAdminRequest } from "@/src/lib/admin-auth";
import { supabaseAdmin } from "@/src/lib/supabase";

export type CandidateResult =
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

type UploadOutcome = { url: string | null } | { error: string };

type ParsedCandidate = {
  nomorUrut: number;
  nama1: string;
  kelas1: string;
  url1: string;
  file1: FormDataEntryValue | null;
  nama2: string;
  kelas2: string;
  url2: string;
  file2: FormDataEntryValue | null;
  nama3: string;
  kelas3: string;
  url3: string;
  file3: FormDataEntryValue | null;
  visi: string;
  misi: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function parseFields(
  formData: FormData,
): { error: string } | { value: ParsedCandidate } {
  const nomorUrut = Number.parseInt(
    String(formData.get("nomor_urut") ?? ""),
    10,
  );
  const nama1 = String(formData.get("nama_kandidat") ?? "").trim();
  const kelas1 = String(formData.get("kelas") ?? "").trim();
  const url1 = String(formData.get("foto_url") ?? "");
  const file1 = formData.get("foto");

  const nama2 = String(formData.get("anggota_2_nama") ?? "").trim();
  const kelas2 = String(formData.get("anggota_2_kelas") ?? "").trim();
  const url2 = String(formData.get("anggota_2_foto_url") ?? "");
  const file2 = formData.get("anggota_2_foto");

  const nama3 = String(formData.get("anggota_3_nama") ?? "").trim();
  const kelas3 = String(formData.get("anggota_3_kelas") ?? "").trim();
  const url3 = String(formData.get("anggota_3_foto_url") ?? "");
  const file3 = formData.get("anggota_3_foto");

  const visi = String(formData.get("visi") ?? "").trim();
  const misi = String(formData.get("misi") ?? "").trim();

  if (!Number.isInteger(nomorUrut) || nomorUrut < 1 || nomorUrut > 999) {
    return { error: "Nomor urut harus angka 1-999." };
  }
  if (
    !nama1 ||
    !kelas1 ||
    !nama2 ||
    !kelas2 ||
    !nama3 ||
    !kelas3 ||
    !visi ||
    !misi
  ) {
    return {
      error: "Nama dan kelas ketiga anggota, visi, serta misi wajib diisi.",
    };
  }

  return {
    value: {
      nomorUrut,
      nama1,
      kelas1,
      url1,
      file1,
      nama2,
      kelas2,
      url2,
      file2,
      nama3,
      kelas3,
      url3,
      file3,
      visi,
      misi,
    },
  };
}

async function resolvePhoto(
  fileValue: FormDataEntryValue | null,
  urlValue: string,
  label: string,
): Promise<UploadOutcome> {
  const urlInput = urlValue.trim();

  if (fileValue instanceof File && fileValue.size > 0) {
    if (fileValue.size > MAX_PHOTO_BYTES) {
      return { error: `Ukuran foto ${label} maksimal 5MB.` };
    }

    const extension = ALLOWED_TYPES[fileValue.type];
    if (!extension) {
      return {
        error: `Format foto ${label} harus JPG, PNG, WEBP, atau GIF.`,
      };
    }

    const path = `photos/${randomUUID()}.${extension}`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from("candidates")
      .upload(path, fileValue, {
        contentType: fileValue.type,
        upsert: false,
      });

    if (uploadError) {
      console.error(`[admin/candidates] Upload foto ${label} gagal:`, {
        message: uploadError.message,
      });
      return { error: `Gagal mengunggah foto ${label}.` };
    }

    const { data: publicUrl } = supabaseAdmin.storage
      .from("candidates")
      .getPublicUrl(path);
    return { url: publicUrl.publicUrl };
  }

  return { url: urlInput || null };
}

async function resolveAllPhotos(
  parsed: ParsedCandidate,
): Promise<
  | { error: string }
  | { urls: [string | null, string | null, string | null] }
> {
  const [photo1, photo2, photo3] = await Promise.all([
    resolvePhoto(parsed.file1, parsed.url1, "Anggota 1"),
    resolvePhoto(parsed.file2, parsed.url2, "Anggota 2"),
    resolvePhoto(parsed.file3, parsed.url3, "Anggota 3"),
  ]);

  if ("error" in photo1) return { error: photo1.error };
  if ("error" in photo2) return { error: photo2.error };
  if ("error" in photo3) return { error: photo3.error };

  return { urls: [photo1.url, photo2.url, photo3.url] };
}

function buildRow(parsed: ParsedCandidate, urls: [string | null, string | null, string | null]) {
  return {
    nomor_urut: parsed.nomorUrut,
    nama_kandidat: parsed.nama1,
    kelas: parsed.kelas1,
    foto_url: urls[0],
    anggota_2_nama: parsed.nama2,
    anggota_2_kelas: parsed.kelas2,
    anggota_2_foto_url: urls[1],
    anggota_3_nama: parsed.nama3,
    anggota_3_kelas: parsed.kelas3,
    anggota_3_foto_url: urls[2],
    visi: parsed.visi,
    misi: parsed.misi,
  };
}

export async function createCandidate(
  formData: FormData,
): Promise<CandidateResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const parsed = parseFields(formData);
  if ("error" in parsed) {
    return { status: "error", message: parsed.error };
  }

  const photos = await resolveAllPhotos(parsed.value);
  if ("error" in photos) {
    return { status: "error", message: photos.error };
  }

  const { error } = await supabaseAdmin
    .from("candidates")
    .insert(buildRow(parsed.value, photos.urls));

  if (error) {
    console.error("[admin/candidates] Insert kandidat gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    if (error.code === "23505") {
      return {
        status: "error",
        message: `Nomor urut ${parsed.value.nomorUrut} sudah dipakai tim lain.`,
      };
    }
    return { status: "error", message: "Gagal menyimpan kandidat." };
  }

  revalidatePath("/admin");
  revalidatePath("/bilik-suara");
  return { status: "ok", message: "Tim kandidat berhasil ditambahkan." };
}

export async function updateCandidate(
  formData: FormData,
): Promise<CandidateResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }

  const id = String(formData.get("id") ?? "").trim();
  if (!UUID_RE.test(id)) {
    return { status: "error", message: "Kandidat tidak valid." };
  }

  const parsed = parseFields(formData);
  if ("error" in parsed) {
    return { status: "error", message: parsed.error };
  }

  const photos = await resolveAllPhotos(parsed.value);
  if ("error" in photos) {
    return { status: "error", message: photos.error };
  }

  const { error } = await supabaseAdmin
    .from("candidates")
    .update(buildRow(parsed.value, photos.urls))
    .eq("id", id);

  if (error) {
    console.error("[admin/candidates] Update kandidat gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    if (error.code === "23505") {
      return {
        status: "error",
        message: `Nomor urut ${parsed.value.nomorUrut} sudah dipakai tim lain.`,
      };
    }
    return { status: "error", message: "Gagal memperbarui kandidat." };
  }

  revalidatePath("/admin");
  revalidatePath("/bilik-suara");
  return { status: "ok", message: "Tim kandidat berhasil diperbarui." };
}

export async function deleteCandidate(id: string): Promise<CandidateResult> {
  if (!(await isAdminRequest())) {
    return { status: "error", message: "Sesi admin tidak valid." };
  }
  if (!UUID_RE.test(id)) {
    return { status: "error", message: "Kandidat tidak valid." };
  }

  const { error } = await supabaseAdmin
    .from("candidates")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[admin/candidates] Delete kandidat gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return { status: "error", message: "Gagal menghapus kandidat." };
  }

  revalidatePath("/admin");
  revalidatePath("/bilik-suara");
  return { status: "ok", message: "Kandidat dihapus." };
}
