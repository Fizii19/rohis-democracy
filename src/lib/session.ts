import { SignJWT, jwtVerify } from "jose";

export const VOTER_COOKIE = "rohis_voter_session";
export const ADMIN_COOKIE = "rohis_admin_session";

const SESSION_MAX_AGE = 60 * 60 * 2;

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("Missing SESSION_SECRET environment variable.");
  }
  return new TextEncoder().encode(secret);
}

export async function signVoterSession(voterId: string): Promise<string> {
  return new SignJWT({ voter_id: voterId, role: "voter" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifyVoterSession(
  token: string | undefined,
): Promise<{ voter_id: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.role !== "voter" || typeof payload.voter_id !== "string") {
      return null;
    }
    return { voter_id: payload.voter_id };
  } catch {
    return null;
  }
}

export async function signAdminSession(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifyAdminSession(
  token: string | undefined,
): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}
