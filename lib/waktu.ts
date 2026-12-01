const ZONA_WIB = "Asia/Jakarta";

/** Mengembalikan tanggal hari ini dalam format YYYY-MM-DD berdasarkan zona waktu Asia/Jakarta. */
export function todayWIB(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_WIB,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Menambahkan sejumlah hari ke tanggal ISO (YYYY-MM-DD) secara deterministik di UTC. */
export function tambahHariISO(tanggalISO: string, jumlahHari: number): string {
  const [tahun, bulan, hari] = tanggalISO.split("-").map(Number);
  const dt = new Date(Date.UTC(tahun, bulan - 1, hari + jumlahHari));
  return dt.toISOString().slice(0, 10);
}

/** Mengembalikan tanggal batas maksimal (60 hari ke depan) dalam zona Asia/Jakarta. */
export function maxDate60DaysWIB(): string {
  return tambahHariISO(todayWIB(), 60);
}

/** Memvalidasi apakah string berbentuk YYYY-MM-DD dan merupakan tanggal kalender yang sah. */
export function isValidISODate(tanggalISO: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalISO)) {
    return false;
  }
  const [tahun, bulan, hari] = tanggalISO.split("-").map(Number);
  const dt = new Date(Date.UTC(tahun, bulan - 1, hari));
  return (
    dt.getUTCFullYear() === tahun &&
    dt.getUTCMonth() === bulan - 1 &&
    dt.getUTCDate() === hari
  );
}

/** Mengembalikan true jika tanggalISO jatuh pada hari Sabtu atau Minggu. */
export function isAkhirPekan(tanggalISO: string): boolean {
  if (!isValidISODate(tanggalISO)) return false;
  const [tahun, bulan, hari] = tanggalISO.split("-").map(Number);
  const hariKe = new Date(Date.UTC(tahun, bulan - 1, hari)).getUTCDay();
  return hariKe === 0 || hariKe === 6;
}

/** Mengubah string jam 'HH:mm' atau 'HH:mm:ss' menjadi total menit sejak 00:00. */
export function jamKeMenit(jam: string): number {
  const bagian = jam.split(":");
  const hh = Number(bagian[0] ?? 0);
  const mm = Number(bagian[1] ?? 0);
  return hh * 60 + mm;
}

/**
 * Membandingkan dua string jam 'HH:mm' (atau 'HH:mm:ss').
 * Mengembalikan negatif jika jamA < jamB, 0 jika sama, positif jika jamA > jamB.
 */
export function bandingkanJam(jamA: string, jamB: string): number {
  return jamKeMenit(jamA) - jamKeMenit(jamB);
}

/** Memformat jam 'HH:mm:ss' atau 'HH:mm' menjadi 'HH:mm'. */
export function formatJam(jam: string): string {
  return jam.slice(0, 5);
}

/** Memformat tanggal ISO 'YYYY-MM-DD' ke format panjang Bahasa Indonesia. */
export function formatTanggalIndonesia(tanggalISO: string): string {
  if (!isValidISODate(tanggalISO)) return tanggalISO;
  const [tahun, bulan, hari] = tanggalISO.split("-").map(Number);
  const dt = new Date(Date.UTC(tahun, bulan - 1, hari));
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

/** Memformat timestamp ISO ke tanggal dan jam WIB. */
export function formatWaktuWIB(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return isoTimestamp;
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: ZONA_WIB,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(dt) + " WIB"
  );
}
