import { z } from "zod";
import {
  bandingkanJam,
  isAkhirPekan,
  isValidISODate,
  jamKeMenit,
  maxDate60DaysWIB,
  todayWIB,
} from "@/lib/waktu";

const FORMAT_JAM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Skema validasi formulir pengajuan peminjaman (BR-2 s.d. BR-4). */
export const pinjamSchema = z
  .object({
    ruang_id: z.coerce
      .number({ error: "Pilih ruangan yang valid." })
      .int("Pilih ruangan yang valid.")
      .positive("Pilih ruangan yang valid."),
    peminjam: z
      .string({ error: "Nama peminjam wajib diisi." })
      .trim()
      .min(3, "Nama peminjam minimal 3 karakter.")
      .max(40, "Nama peminjam maksimal 40 karakter."),
    keperluan: z
      .string({ error: "Keperluan wajib diisi." })
      .trim()
      .min(5, "Keperluan minimal 5 karakter.")
      .max(120, "Keperluan maksimal 120 karakter."),
    tanggal: z
      .string({ error: "Tanggal peminjaman wajib diisi." })
      .trim()
      .refine((val) => isValidISODate(val), "Format tanggal tidak valid."),
    mulai: z
      .string({ error: "Jam mulai wajib diisi." })
      .trim()
      .regex(FORMAT_JAM_REGEX, "Format jam mulai harus HH:mm.")
      .refine(
        (val) => bandingkanJam(val, "07:00") >= 0 && bandingkanJam(val, "17:00") <= 0,
        "Jam mulai harus berada dalam jam operasional (07:00–17:00)."
      ),
    selesai: z
      .string({ error: "Jam selesai wajib diisi." })
      .trim()
      .regex(FORMAT_JAM_REGEX, "Format jam selesai harus HH:mm.")
      .refine(
        (val) => bandingkanJam(val, "07:00") >= 0 && bandingkanJam(val, "17:00") <= 0,
        "Jam selesai harus berada dalam jam operasional (07:00–17:00)."
      ),
    jumlah_orang: z.coerce
      .number({ error: "Jumlah orang harus berupa angka." })
      .int("Jumlah orang harus berupa bilangan bulat.")
      .positive("Jumlah orang harus lebih dari 0."),
  })
  .superRefine((data, ctx) => {
    // Validasi aturan tanggal pada zona waktu Asia/Jakarta (BR-2)
    if (isValidISODate(data.tanggal)) {
      const hariIni = todayWIB();
      const batasMaks = maxDate60DaysWIB();

      if (data.tanggal < hariIni) {
        ctx.addIssue({
          code: "custom",
          path: ["tanggal"],
          message: "Tanggal peminjaman tidak boleh berada di masa lalu.",
        });
      } else if (data.tanggal > batasMaks) {
        ctx.addIssue({
          code: "custom",
          path: ["tanggal"],
          message: "Tanggal peminjaman maksimal 60 hari ke depan.",
        });
      } else if (isAkhirPekan(data.tanggal)) {
        ctx.addIssue({
          code: "custom",
          path: ["tanggal"],
          message: "Peminjaman tidak diperbolehkan pada hari Sabtu dan Minggu.",
        });
      }
    }

    // Validasi urutan jam dan durasi maksimal 3 jam (BR-3)
    if (FORMAT_JAM_REGEX.test(data.mulai) && FORMAT_JAM_REGEX.test(data.selesai)) {
      if (bandingkanJam(data.selesai, data.mulai) <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["selesai"],
          message: "Jam selesai harus setelah jam mulai.",
        });
      } else if (jamKeMenit(data.selesai) - jamKeMenit(data.mulai) > 180) {
        ctx.addIssue({
          code: "custom",
          path: ["selesai"],
          message: "Jam peminjaman maksimal 3 jam.",
        });
      }
    }
  });

/** Skema validasi formulir cek status peminjaman (/cek). */
export const cekStatusSchema = z.object({
  nomor: z.coerce
    .number({ error: "Nomor peminjaman harus berupa angka." })
    .int("Nomor peminjaman tidak valid.")
    .positive("Nomor peminjaman harus lebih dari 0."),
  peminjam: z
    .string({ error: "Nama peminjam wajib diisi." })
    .trim()
    .min(3, "Nama peminjam minimal 3 karakter.")
    .max(40, "Nama peminjam maksimal 40 karakter."),
});

/** Skema validasi penolakan permohonan oleh admin (BR-7). */
export const tolakSchema = z.object({
  id: z.coerce
    .number({ error: "ID peminjaman tidak valid." })
    .int("ID peminjaman tidak valid.")
    .positive("ID peminjaman tidak valid."),
  alasan: z
    .string({ error: "Alasan penolakan wajib diisi." })
    .trim()
    .min(5, "Alasan penolakan wajib diisi minimal 5 karakter.")
    .max(500, "Alasan penolakan maksimal 500 karakter."),
});

/** Skema validasi tambah/ubah ruangan oleh admin. */
export const ruangSchema = z.object({
  nama: z
    .string({ error: "Nama ruangan wajib diisi." })
    .trim()
    .min(3, "Nama ruangan minimal 3 karakter.")
    .max(40, "Nama ruangan maksimal 40 karakter."),
  jenis: z.enum(["lab", "kelas", "aula"], {
    error: "Pilih jenis ruangan yang valid (lab, kelas, atau aula).",
  }),
  kapasitas: z.coerce
    .number({ error: "Kapasitas harus berupa angka." })
    .int("Kapasitas harus bilangan bulat.")
    .positive("Kapasitas harus lebih dari 0."),
  lokasi: z
    .string({ error: "Lokasi ruangan wajib diisi." })
    .trim()
    .min(1, "Lokasi ruangan wajib diisi.")
    .max(100, "Lokasi ruangan maksimal 100 karakter."),
});

/** Mengubah ZodError menjadi peta pesan galat pertama per nama field. */
export function mapZodFieldErrors(error: z.ZodError): Record<string, string> {
  const hasil: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!hasil[key]) {
      hasil[key] = issue.message;
    }
  }
  return hasil;
}
