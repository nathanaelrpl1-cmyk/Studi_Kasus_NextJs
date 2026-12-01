import type { Metadata } from "next";
import { CekStatusForm } from "@/components/booking/cek-status-form";

export const metadata: Metadata = {
  title: "Cek Status Peminjaman",
};

export default function CekPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
          Cek Status Peminjaman
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan nomor peminjaman dan nama peminjam yang sama persis dengan saat
          pengajuan untuk melihat status terbaru.
        </p>
      </div>

      <CekStatusForm />
    </div>
  );
}
