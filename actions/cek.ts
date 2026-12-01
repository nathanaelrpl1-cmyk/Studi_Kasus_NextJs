"use server";

import { headers } from "next/headers";
import {
  createSupabaseServer,
  isSupabaseServerConfigured,
} from "@/lib/supabase-server";
import type { StatusPeminjaman } from "@/lib/types";
import { cekStatusSchema, mapZodFieldErrors } from "@/lib/validation";

export interface CekStatusState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  values: {
    nomor: string;
    peminjam: string;
  };
  result?: {
    id: number;
    ruangNama: string;
    ruangLokasi: string;
    tanggal: string;
    mulai: string;
    selesai: string;
    keperluan: string;
    status: StatusPeminjaman;
    alasanTolak: string | null;
  };
}

// Pembatasan percobaan sederhana di memori (maksimal 20 percobaan per menit per klien)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_ATTEMPTS = 20;
const attemptStore = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attemptStore.get(key);
  if (!entry || now > entry.resetAt) {
    attemptStore.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_ATTEMPTS;
}

const PESAN_TIDAK_DITEMUKAN =
  "Data tidak ditemukan. Periksa nomor dan nama Anda.";

/** Server Action untuk memeriksa status permohonan berdasar nomor dan nama peminjam. */
export async function cekStatusPeminjaman(
  _prevState: CekStatusState,
  formData: FormData
): Promise<CekStatusState> {
  const values = {
    nomor: String(formData.get("nomor") ?? ""),
    peminjam: String(formData.get("peminjam") ?? ""),
  };

  if (!isSupabaseServerConfigured()) {
    return {
      ok: false,
      message: "Basis data belum terhubung.",
      values,
    };
  }

  const hdrs = await headers();
  const clientKey =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "lokal";

  if (isRateLimited(clientKey)) {
    return {
      ok: false,
      message:
        "Terlalu banyak percobaan pemeriksaan. Tunggu satu menit lalu coba lagi.",
      values,
    };
  }

  const parsed = cekStatusSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      errors: mapZodFieldErrors(parsed.error),
      values,
    };
  }

  const { nomor, peminjam } = parsed.data;
  const supabase = createSupabaseServer();

  const { data, error } = await supabase
    .from("peminjaman")
    .select(
      "id, peminjam, keperluan, tanggal, mulai, selesai, status, alasan_tolak, ruang:ruang_id(nama, lokasi)"
    )
    .eq("id", nomor)
    .maybeSingle();

  if (error || !data) {
    return {
      ok: false,
      message: PESAN_TIDAK_DITEMUKAN,
      values,
    };
  }

  // Cocokkan nama peminjam secara case-insensitive setelah trim
  const namaTersimpan = String(data.peminjam ?? "").trim().toLowerCase();
  const namaInput = peminjam.trim().toLowerCase();

  if (namaTersimpan !== namaInput) {
    // Kembalikan pesan generik yang sama persis agar tidak membocorkan keberadaan nomor
    return {
      ok: false,
      message: PESAN_TIDAK_DITEMUKAN,
      values,
    };
  }

  const ruangObj = Array.isArray(data.ruang) ? data.ruang[0] : data.ruang;

  return {
    ok: true,
    values,
    result: {
      id: data.id,
      ruangNama: ruangObj?.nama ?? "-",
      ruangLokasi: ruangObj?.lokasi ?? "-",
      tanggal: data.tanggal,
      mulai: data.mulai,
      selesai: data.selesai,
      keperluan: data.keperluan,
      status: data.status as StatusPeminjaman,
      alasanTolak: data.alasan_tolak,
    },
  };
}
