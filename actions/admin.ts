"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import {
  createSupabaseServer,
  isSupabaseServerConfigured,
} from "@/lib/supabase-server";
import { tolakSchema } from "@/lib/validation";

export interface AdminActionResult {
  ok: boolean;
  message: string;
}

/**
 * Menyetujui permohonan peminjaman lewat fungsi SQL transaksional setujui_peminjaman.
 * Fungsi SQL otomatis menolak permohonan 'menunggu' lain yang bentrok.
 */
export async function setujuiPermohonan(
  id: number
): Promise<AdminActionResult> {
  await requireAdmin();

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, message: "ID permohonan tidak valid." };
  }

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung." };
  }

  const supabase = createSupabaseServer();
  const { error } = await supabase.rpc("setujui_peminjaman", { p_id: id });

  if (error) {
    const msg = error.message ?? "";
    if (error.code === "23P01" || msg.toLowerCase().includes("bentrok")) {
      return {
        ok: false,
        message: "Jadwal bentrok dengan peminjaman lain yang telah disetujui.",
      };
    }
    if (msg.toLowerCase().includes("sudah berstatus")) {
      return {
        ok: false,
        message: "Permohonan ini sudah diproses sebelumnya.",
      };
    }
    if (msg.toLowerCase().includes("tidak ditemukan")) {
      return {
        ok: false,
        message: "Permohonan peminjaman tidak ditemukan.",
      };
    }
    return {
      ok: false,
      message: "Gagal menyetujui permohonan. Silakan coba lagi.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/peminjaman");
  revalidatePath("/ruang");

  return {
    ok: true,
    message:
      "Permohonan disetujui. Permohonan menunggu lain yang bentrok otomatis ditolak.",
  };
}

/**
 * Menolak permohonan peminjaman yang masih berstatus 'menunggu' dengan alasan wajib >= 5 karakter.
 */
export async function tolakPermohonan(
  id: number,
  alasan: string
): Promise<AdminActionResult> {
  await requireAdmin();

  if (!isSupabaseServerConfigured()) {
    return { ok: false, message: "Basis data belum terhubung." };
  }

  const parsed = tolakSchema.safeParse({ id, alasan });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Alasan penolakan wajib diisi minimal 5 karakter.",
    };
  }

  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("peminjaman")
    .update({
      status: "ditolak",
      alasan_tolak: parsed.data.alasan,
    })
    .eq("id", parsed.data.id)
    .eq("status", "menunggu")
    .select("id");

  if (error) {
    return {
      ok: false,
      message: "Gagal menolak permohonan. Periksa alasan penolakan.",
    };
  }

  if (!data || data.length === 0) {
    return {
      ok: false,
      message: "Permohonan tidak ditemukan atau sudah diproses sebelumnya.",
    };
  }

  revalidatePath("/admin");

  return {
    ok: true,
    message: "Permohonan berhasil ditolak.",
  };
}
