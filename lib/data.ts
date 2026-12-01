import "server-only";

import { connection } from "next/server";
import {
  createSupabaseServer,
  isSupabaseServerConfigured,
} from "@/lib/supabase-server";
import type {
  JadwalPublik,
  JenisRuang,
  PeminjamanAdmin,
  Ruang,
  StatusPeminjaman,
} from "@/lib/types";
import { todayWIB } from "@/lib/waktu";

const JENIS_VALID = new Set<JenisRuang>(["lab", "kelas", "aula"]);

export function parseJenisRuang(value: string | undefined): JenisRuang | null {
  if (!value) return null;
  return JENIS_VALID.has(value as JenisRuang) ? (value as JenisRuang) : null;
}

/** Mengambil daftar ruangan aktif untuk halaman publik, opsional dengan filter jenis. */
export async function getRuangAktif(jenis?: JenisRuang | null): Promise<{
  data: Ruang[];
  error: string | null;
}> {
  await connection();
  if (!isSupabaseServerConfigured()) {
    return {
      data: [],
      error: "Basis data belum terhubung. Lengkapi variabel lingkungan Supabase di server.",
    };
  }

  const supabase = createSupabaseServer();
  let query = supabase
    .from("ruang")
    .select("id, nama, jenis, kapasitas, lokasi, aktif")
    .eq("aktif", true)
    .order("nama", { ascending: true });

  if (jenis) {
    query = query.eq("jenis", jenis);
  }

  const { data, error } = await query;
  if (error) {
    return { data: [], error: "Gagal memuat daftar ruangan." };
  }
  return { data: (data ?? []) as Ruang[], error: null };
}

/** Mengambil seluruh ruangan (aktif dan nonaktif) untuk manajemen admin. */
export async function getSemuaRuang(): Promise<{
  data: Ruang[];
  error: string | null;
}> {
  await connection();
  if (!isSupabaseServerConfigured()) {
    return {
      data: [],
      error: "Basis data belum terhubung.",
    };
  }

  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("ruang")
    .select("id, nama, jenis, kapasitas, lokasi, aktif")
    .order("id", { ascending: true });

  if (error) {
    return { data: [], error: "Gagal memuat data ruangan." };
  }
  return { data: (data ?? []) as Ruang[], error: null };
}

/** Mengambil satu ruangan berdasarkan ID. */
export async function getRuangById(id: number): Promise<Ruang | null> {
  await connection();
  if (!isSupabaseServerConfigured()) return null;

  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("ruang")
    .select("id, nama, jenis, kapasitas, lokasi, aktif")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return data as Ruang;
}

/**
 * Mengambil jadwal peminjaman disetujui untuk satu ruangan mulai hari ini ke depan.
 * Kolom peminjam TIDAK pernah di-select agar data pribadi tetap terlindungi.
 */
export async function getJadwalRuangDisetujui(ruangId: number): Promise<{
  data: JadwalPublik[];
  error: string | null;
}> {
  await connection();
  if (!isSupabaseServerConfigured()) {
    return { data: [], error: "Basis data belum terhubung." };
  }

  const supabase = createSupabaseServer();
  const hariIni = todayWIB();

  const { data, error } = await supabase
    .from("peminjaman")
    .select("id, ruang_id, keperluan, tanggal, mulai, selesai")
    .eq("ruang_id", ruangId)
    .eq("status", "disetujui")
    .gte("tanggal", hariIni)
    .order("tanggal", { ascending: true })
    .order("mulai", { ascending: true });

  if (error) {
    return { data: [], error: "Gagal memuat jadwal ruangan." };
  }
  return { data: (data ?? []) as JadwalPublik[], error: null };
}

/**
 * Mengambil semua jadwal publik berstatus 'disetujui'.
 * Kolom peminjam TIDAK pernah di-select.
 */
export async function getJadwalPublik(limit?: number): Promise<{
  data: JadwalPublik[];
  error: string | null;
}> {
  await connection();
  if (!isSupabaseServerConfigured()) {
    return {
      data: [],
      error: "Basis data belum terhubung. Lengkapi variabel lingkungan Supabase di server.",
    };
  }

  const supabase = createSupabaseServer();
  let query = supabase
    .from("peminjaman")
    .select(
      "id, ruang_id, keperluan, tanggal, mulai, selesai, ruang:ruang_id(id, nama, jenis, lokasi)"
    )
    .eq("status", "disetujui")
    .order("tanggal", { ascending: true })
    .order("mulai", { ascending: true });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) {
    return { data: [], error: "Gagal memuat jadwal publik." };
  }
  return { data: (data ?? []) as unknown as JadwalPublik[], error: null };
}

/** Mengambil statistik dan daftar permohonan untuk dasbor admin. */
export async function getAdminDashboardData(
  statusFilter?: StatusPeminjaman | null
): Promise<{
  peminjaman: PeminjamanAdmin[];
  stats: {
    totalRuang: number;
    totalPermohonan: number;
    menunggu: number;
    disetujui: number;
    ditolak: number;
  };
  error: string | null;
}> {
  await connection();
  const emptyStats = {
    totalRuang: 0,
    totalPermohonan: 0,
    menunggu: 0,
    disetujui: 0,
    ditolak: 0,
  };

  if (!isSupabaseServerConfigured()) {
    return {
      peminjaman: [],
      stats: emptyStats,
      error: "Basis data belum terhubung.",
    };
  }

  const supabase = createSupabaseServer();

  const [ruangCountRes, allStatusRes, listRes] = await Promise.all([
    supabase.from("ruang").select("id", { count: "exact", head: true }),
    supabase.from("peminjaman").select("status"),
    (() => {
      let q = supabase
        .from("peminjaman")
        .select(
          "id, ruang_id, peminjam, keperluan, tanggal, mulai, selesai, jumlah_orang, status, alasan_tolak, dibuat, ruang:ruang_id(id, nama, jenis, lokasi, kapasitas)"
        )
        .order("dibuat", { ascending: false });
      if (statusFilter) {
        q = q.eq("status", statusFilter);
      }
      return q;
    })(),
  ]);

  if (listRes.error || allStatusRes.error || ruangCountRes.error) {
    return {
      peminjaman: [],
      stats: emptyStats,
      error: "Gagal memuat data dasbor admin.",
    };
  }

  const rows = (allStatusRes.data ?? []) as { status: StatusPeminjaman }[];
  const stats = {
    totalRuang: ruangCountRes.count ?? 0,
    totalPermohonan: rows.length,
    menunggu: rows.filter((r) => r.status === "menunggu").length,
    disetujui: rows.filter((r) => r.status === "disetujui").length,
    ditolak: rows.filter((r) => r.status === "ditolak").length,
  };

  return {
    peminjaman: (listRes.data ?? []) as unknown as PeminjamanAdmin[],
    stats,
    error: null,
  };
}
