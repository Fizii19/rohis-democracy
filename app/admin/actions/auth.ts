"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import {
  ADMIN_COOKIE,
  signAdminSession,
} from "@/src/lib/session";

export type LoginResult =
  | { status: "ok" }
  | { status: "error"; message: string };

function safeEqual(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function loginAdmin(password: string): Promise<LoginResult> {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return {
      status: "error",
      message: "ADMIN_PASSWORD belum dikonfigurasi di server.",
    };
  }

  if (!password || !safeEqual(password, expected)) {
    return { status: "error", message: "Password admin salah." };
  }

  const token = await signAdminSession();
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return { status: "ok" };
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  revalidatePath("/admin");
}
