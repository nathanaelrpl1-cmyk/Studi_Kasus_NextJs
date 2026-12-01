import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySessionToken,
  type AdminSessionPayload,
} from "@/lib/session-crypto";

/** Membuat cookie sesi admin httpOnly bertanda tangan HS256 selama 8 jam. */
export async function createSession(): Promise<void> {
  const token = await signSessionToken();
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

/** Mengambil sesi admin saat ini dari cookie, atau null jika belum masuk / kedaluwarsa. */
export async function getSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/** Menghapus cookie sesi admin saat logout. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Penjaga akses server: memastikan permintaan memiliki sesi admin yang sah.
 * Jika tidak, alihkan ke /login. Wajib dipanggil di awal Server Component dan Server Action admin.
 */
export async function requireAdmin(): Promise<AdminSessionPayload> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
