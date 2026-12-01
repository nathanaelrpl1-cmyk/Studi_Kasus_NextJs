export type JenisRuang = "lab" | "kelas" | "aula";

export type StatusPeminjaman = "menunggu" | "disetujui" | "ditolak";

export interface Ruang {
  id: number;
  nama: string;
  jenis: JenisRuang;
  kapasitas: number;
  lokasi: string;
  aktif: boolean;
}

/**
 * Representasi jadwal publik tanpa field pribadi (nama peminjam).
 */
export interface JadwalPublik {
  id: number;
  ruang_id: number;
  keperluan: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  ruang?: {
    id?: number;
    nama: string;
    jenis: JenisRuang;
    lokasi: string;
  } | null;
}

/**
 * Representasi lengkap peminjaman untuk kebutuhan dasbor admin.
 */
export interface PeminjamanAdmin {
  id: number;
  ruang_id: number;
  peminjam: string;
  keperluan: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  jumlah_orang: number;
  status: StatusPeminjaman;
  alasan_tolak: string | null;
  dibuat: string;
  ruang?: {
    id: number;
    nama: string;
    jenis: JenisRuang;
    lokasi: string;
    kapasitas: number;
  } | null;
}

export const LABEL_JENIS_RUANG: Record<JenisRuang, string> = {
  lab: "Laboratorium",
  kelas: "Ruang Kelas",
  aula: "Aula",
};

export const LABEL_STATUS_PEMINJAMAN: Record<StatusPeminjaman, string> = {
  menunggu: "Menunggu",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
};
