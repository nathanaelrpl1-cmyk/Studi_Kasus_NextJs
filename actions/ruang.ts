"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import {
  createSupabaseServer,
  isSupabaseServerConfigured,
} from "@/lib/supabase-server";
import { mapZodFieldErrors, ruangSchema } from "@/lib/validation";

export interface RuangFormValues {
  nama: string;
  jenis: string;
  kapasitas: string;
  lokasi: string;
}

export interface TambahRuangState {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  values: RuangFormValues;
}

export interface RuangActionResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

function revalidateRuangPaths(ruangId?: number) {
  revalidatePath("/admin/ruang");
  revalidatePath("/admin");
  revalidatePath("/ruang");
  revalidatePath("/pinjam");
  revalidatePath("/");
  if (ruangId) {
    revalidatePath(`/ruang/${ruangId}`);
  }
}

/** Menambahkan ruangan baru (hanya admin). */
export async function tambahRuang(
  _prevState: TambahRuangState,
  formData: FormData
): Promise<TambahRuangState> {
  await requireAdmin();

  const values: RuangFormValues = {
    nama: String(formData.get("nama") ?? ""),
    jenis: String(formData.get("jenis") ?? "lab"),
    kapasitas: String(formData.get("kapasitas") ?? ""),
    lokasi: String(formData.get("lokasi") ?? ""),
  };

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung.", values };
  }

  const parsed = ruangSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data ruangan yang dimasukkan.",
      errors: mapZodFieldErrors(parsed.error),
      values,
    };
  }

  const supabase = createSupabaseServer();
  const { error } = await supabase.from("ruang").insert({
    nama: parsed.data.nama,
    jenis: parsed.data.jenis,
    kapasitas: parsed.data.kapasitas,
    lokasi: parsed.data.lokasi,
    aktif: true,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "Nama ruang sudah dipakai.",
        errors: { nama: "Nama ruang sudah dipakai." },
        values,
      };
    }
    return {
      ok: false,
      message: "Gagal menambahkan ruangan. Pastikan seluruh isian valid.",
      values,
    };
  }

  revalidateRuangPaths();

  return {
    ok: true,
    message: `Ruangan "${parsed.data.nama}" berhasil ditambahkan.`,
    values: { nama: "", jenis: "lab", kapasitas: "", lokasi: "" },
  };
}

/** Mengubah informasi ruangan yang sudah ada (hanya admin). */
export async function ubahRuang(
  id: number,
  formData: FormData
): Promise<RuangActionResult> {
  await requireAdmin();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, message: "ID ruangan tidak valid." };
  }

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung." };
  }

  const parsed = ruangSchema.safeParse({
    nama: formData.get("nama"),
    jenis: formData.get("jenis"),
    kapasitas: formData.get("kapasitas"),
    lokasi: formData.get("lokasi"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data ruangan tidak valid.",
      errors: mapZodFieldErrors(parsed.error),
    };
  }

  const supabase = createSupabaseServer();
  const { error } = await supabase
    .from("ruang")
    .update({
      nama: parsed.data.nama,
      jenis: parsed.data.jenis,
      kapasitas: parsed.data.kapasitas,
      lokasi: parsed.data.lokasi,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "Nama ruang sudah dipakai.",
        errors: { nama: "Nama ruang sudah dipakai." },
      };
    }
    return { ok: false, message: "Gagal memperbarui data ruangan." };
  }

  revalidateRuangPaths(id);
  return { ok: true, message: "Informasi ruangan berhasil diperbarui." };
}

/** Mengaktifkan atau menonaktifkan ruangan (hanya admin). */
export async function toggleAktif(
  id: number,
  aktifSekarang: boolean
): Promise<RuangActionResult> {
  await requireAdmin();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, message: "ID ruangan tidak valid." };
  }

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung." };
  }

  const statusBaru = !aktifSekarang;
  const supabase = createSupabaseServer();
  const { error } = await supabase
    .from("ruang")
    .update({ aktif: statusBaru })
    .eq("id", id);

  if (error) {
    return { ok: false, message: "Gagal mengubah status ruangan." };
  }

  revalidateRuangPaths(id);

  return {
    ok: true,
    message: statusBaru
      ? "Ruangan berhasil diaktifkan."
      : "Ruangan berhasil dinonaktifkan.",
  };
}

/**
 * Menghapus ruangan (hanya admin).
 * Jika ruangan pernah dipinjam (error FK 23503), tolak dengan pesan ramah.
 */
export async function hapusRuang(id: number): Promise<RuangActionResult> {
  await requireAdmin();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, message: "ID ruangan tidak valid." };
  }

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung." };
  }

  const supabase = createSupabaseServer();
  const { error } = await supabase.from("ruang").delete().eq("id", id);

  if (error) {
    if (error.code === "23503") {
      return {
        ok: false,
        message:
          "Ruang ini pernah dipinjam sehingga tidak bisa dihapus. Nonaktifkan saja.",
      };
    }
    return { ok: false, message: "Gagal menghapus ruangan." };
  }

  revalidateRuangPaths(id);

  return { ok: true, message: "Ruangan berhasil dihapus." };
}
