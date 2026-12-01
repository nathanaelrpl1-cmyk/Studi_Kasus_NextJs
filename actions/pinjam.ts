"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseServer,
  isSupabaseServerConfigured,
} from "@/lib/supabase-server";
import { mapZodFieldErrors, pinjamSchema } from "@/lib/validation";
import {
  bandingkanJam,
  isAkhirPekan,
  maxDate60DaysWIB,
  todayWIB,
} from "@/lib/waktu";

export interface PinjamFormValues {
  ruang_id: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  jumlah_orang: string;
  peminjam: string;
  keperluan: string;
}

export interface PinjamActionState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  values: PinjamFormValues;
  booking?: {
    id: number;
    ruangNama: string;
    tanggal: string;
    mulai: string;
    selesai: string;
    peminjam: string;
    keperluan: string;
  };
}

function extractValues(formData: FormData): PinjamFormValues {
  return {
    ruang_id: String(formData.get("ruang_id") ?? ""),
    tanggal: String(formData.get("tanggal") ?? ""),
    mulai: String(formData.get("mulai") ?? ""),
    selesai: String(formData.get("selesai") ?? ""),
    jumlah_orang: String(formData.get("jumlah_orang") ?? ""),
    peminjam: String(formData.get("peminjam") ?? ""),
    keperluan: String(formData.get("keperluan") ?? ""),
  };
}

/** Server Action pengajuan peminjaman ruangan dengan validasi berlapis. */
export async function ajukanPeminjaman(
  _prevState: PinjamActionState,
  formData: FormData
): Promise<PinjamActionState> {
  const values = extractValues(formData);

  if (!isSupabaseServerConfigured()) {
    return {
      ok: false,
      message: "Basis data belum terhubung. Silakan hubungi administrator.",
      values,
    };
  }

  // 1. Parse FormData dengan pinjamSchema (Zod)
  const parsed = pinjamSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Terdapat isian yang belum sesuai. Periksa pesan di bawah setiap kolom.",
      errors: mapZodFieldErrors(parsed.error),
      values,
    };
  }

  const data = parsed.data;
  const supabase = createSupabaseServer();

  // 2. Ambil ruang dari database: wajib ada, aktif (BR-1), dan kapasitas cukup (BR-4)
  const { data: ruang, error: ruangError } = await supabase
    .from("ruang")
    .select("id, nama, kapasitas, aktif")
    .eq("id", data.ruang_id)
    .maybeSingle();

  if (ruangError) {
    return {
      ok: false,
      message: "Gagal memeriksa data ruangan. Silakan coba lagi.",
      values,
    };
  }

  if (!ruang || !ruang.aktif) {
    return {
      ok: false,
      message: "Ruangan yang dipilih tidak tersedia atau sedang nonaktif.",
      errors: {
        ruang_id: "Pilih ruangan aktif yang tersedia.",
      },
      values,
    };
  }

  if (data.jumlah_orang > ruang.kapasitas) {
    return {
      ok: false,
      message: "Jumlah orang melebihi kapasitas ruangan.",
      errors: {
        jumlah_orang: `Jumlah orang melebihi kapasitas ruangan (${ruang.kapasitas} orang).`,
      },
      values,
    };
  }

  // 3. Pemeriksaan ulang tanggal pada zona waktu Asia/Jakarta (BR-2)
  const hariIni = todayWIB();
  const batasMaks = maxDate60DaysWIB();
  if (data.tanggal < hariIni) {
    return {
      ok: false,
      errors: {
        tanggal: "Tanggal peminjaman tidak boleh berada di masa lalu.",
      },
      values,
    };
  }
  if (data.tanggal > batasMaks) {
    return {
      ok: false,
      errors: {
        tanggal: "Tanggal peminjaman maksimal 60 hari ke depan.",
      },
      values,
    };
  }
  if (isAkhirPekan(data.tanggal)) {
    return {
      ok: false,
      errors: {
        tanggal: "Peminjaman tidak diperbolehkan pada hari Sabtu dan Minggu.",
      },
      values,
    };
  }

  // 4. Cek bentrok dengan peminjaman berstatus 'disetujui' (BR-5)
  // Rumus: a.mulai < b.selesai AND a.selesai > b.mulai (jam menempel diperbolehkan)
  const { data: jadwalDisetujui, error: cekBentrokError } = await supabase
    .from("peminjaman")
    .select("mulai, selesai")
    .eq("ruang_id", data.ruang_id)
    .eq("tanggal", data.tanggal)
    .eq("status", "disetujui");

  if (cekBentrokError) {
    return {
      ok: false,
      message: "Gagal memeriksa ketersediaan jadwal ruangan.",
      values,
    };
  }

  const adaBentrok = (jadwalDisetujui ?? []).some(
    (item) =>
      bandingkanJam(data.mulai, item.selesai) < 0 &&
      bandingkanJam(data.selesai, item.mulai) > 0
  );

  if (adaBentrok) {
    return {
      ok: false,
      message: "Ruangan tidak tersedia pada waktu tersebut.",
      errors: {
        mulai:
          "Jam yang dipilih bentrok dengan peminjaman lain yang telah disetujui.",
      },
      values,
    };
  }

  // 5. Insert permohonan dengan status awal 'menunggu'
  const { data: inserted, error: insertError } = await supabase
    .from("peminjaman")
    .insert({
      ruang_id: data.ruang_id,
      peminjam: data.peminjam,
      keperluan: data.keperluan,
      tanggal: data.tanggal,
      mulai: data.mulai,
      selesai: data.selesai,
      jumlah_orang: data.jumlah_orang,
      status: "menunggu",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    const code = insertError?.code;
    if (code === "23P01") {
      return {
        ok: false,
        message: "Ruangan tidak tersedia pada waktu tersebut.",
        errors: {
          mulai: "Jadwal bertumpuk dengan peminjaman lain yang sudah disetujui.",
        },
        values,
      };
    }
    if (code === "23514") {
      return {
        ok: false,
        message:
          "Isian tidak memenuhi ketentuan waktu operasional atau batas karakter.",
        values,
      };
    }
    return {
      ok: false,
      message: "Permohonan gagal disimpan. Silakan periksa isian dan coba lagi.",
      values,
    };
  }

  revalidatePath("/admin");

  // 6. Kembalikan data konfirmasi beserta nomor peminjaman
  return {
    ok: true,
    values: {
      ruang_id: "",
      tanggal: "",
      mulai: "",
      selesai: "",
      jumlah_orang: "",
      peminjam: "",
      keperluan: "",
    },
    booking: {
      id: inserted.id,
      ruangNama: ruang.nama,
      tanggal: data.tanggal,
      mulai: data.mulai,
      selesai: data.selesai,
      peminjam: data.peminjam,
      keperluan: data.keperluan,
    },
  };
}
