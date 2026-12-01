import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Klien Supabase publik memakai publishable key.
 * Hanya digunakan bila perlu membaca tabel ruang dari sisi publik (sesuai RLS).
 */
export function createSupabasePublic(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Konfigurasi kunci publik Supabase belum lengkap."
    );
  }

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
