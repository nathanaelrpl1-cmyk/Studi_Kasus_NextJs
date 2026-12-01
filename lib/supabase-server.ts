import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Memeriksa apakah variabel lingkungan Supabase server sudah terpasang. */
export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  );
}

/**
 * Membuat klien Supabase khusus server memakai SUPABASE_SECRET_KEY.
 * Tidak boleh diimpor dari Client Component dan tidak memakai prefix NEXT_PUBLIC_.
 */
export function createSupabaseServer(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Konfigurasi basis data server belum lengkap. Pastikan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY sudah diisi."
    );
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
