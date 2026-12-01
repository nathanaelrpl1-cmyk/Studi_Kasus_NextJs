"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/session";

export interface LoginState {
  error?: string;
}

/**
 * Membandingkan dua string secara aman terhadap timing attack dengan
 * menyamakan panjang keduanya memakai hash SHA-256 terlebih dahulu.
 */
function safePasswordEqual(input: string, expected: string): boolean {
  const hashInput = createHash("sha256").update(input, "utf8").digest();
  const hashExpected = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(hashInput, hashExpected);
}

/** Server Action untuk login admin menggunakan ADMIN_PASSWORD. */
export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawPassword = formData.get("password");
  const password = typeof rawPassword === "string" ? rawPassword : "";
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || !process.env.SESSION_SECRET) {
    return {
      error: "Autentikasi admin belum dikonfigurasi di server.",
    };
  }

  if (!password || !safePasswordEqual(password, adminPassword)) {
    // Sengaja tidak membocorkan detail kegagalan login
    return { error: "Kata sandi salah." };
  }

  await createSession();
  redirect("/admin");
}

/** Server Action untuk mengakhiri sesi admin dan kembali ke halaman login. */
export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
