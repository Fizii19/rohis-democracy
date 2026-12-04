"use server";

import { cookies } from "next/headers";

import { supabaseAdmin } from "@/src/lib/supabase";
import {
  VOTER_COOKIE,
  verifyVoterSession,
} from "@/src/lib/session";

export type SubmitVoteResult =
  | { status: "ok"; receipt: string }
  | { status: "error"; message: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function submitVote(
  candidateId: string,
): Promise<SubmitVoteResult> {
  if (!UUID_RE.test(candidateId)) {
    return { status: "error", message: "Kandidat tidak valid." };
  }

  const cookieStore = await cookies();
  const session = await verifyVoterSession(
    cookieStore.get(VOTER_COOKIE)?.value,
  );

  if (!session) {
    return {
      status: "error",
      message: "Sesi kamu tidak valid. Silakan masuk kembali.",
    };
  }

  const { data, error } = await supabaseAdmin.rpc("submit_vote", {
    p_voter_id: session.voter_id,
    p_candidate_id: candidateId,
  });

  if (error) {
    console.error("[vote] RPC submit_vote gagal:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    return {
      status: "error",
      message: "Gagal mengirim suara. Silakan coba lagi.",
    };
  }

  const result = data as { success?: boolean; message?: string } | null;

  if (!result?.success) {
    return {
      status: "error",
      message: result?.message ?? "Suara gagal direkam.",
    };
  }

  cookieStore.delete(VOTER_COOKIE);

  return { status: "ok", receipt: new Date().toISOString() };
}
