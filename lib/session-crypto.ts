import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const SESSION_COOKIE_NAME = "pinjamlab_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 8; // 8 jam

export interface AdminSessionPayload extends JWTPayload {
  role: "admin";
}

function getSecretKey(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

/** Membuat JWT sesi admin bertanda tangan HS256 dengan masa berlaku 8 jam. */
export async function signSessionToken(): Promise<string> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("Variabel lingkungan SESSION_SECRET belum diatur.");
  }

  const key = new TextEncoder().encode(secret);
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(key);
}

/** Memverifikasi token JWT sesi admin. Mengembalikan payload atau null bila tidak valid. */
export async function verifySessionToken(
  token: string | undefined
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const key = getSecretKey();
  if (!key) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    if (payload.role !== "admin") {
      return null;
    }
    return payload as AdminSessionPayload;
  } catch {
    return null;
  }
}
