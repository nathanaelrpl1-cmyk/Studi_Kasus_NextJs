import Link from "next/link";
import { Building2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#d7e1ef] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2 font-medium text-[#173B70]">
          <Building2 className="h-4 w-4" />
          <span>PinjamLab — Sistem Peminjaman Ruang &amp; Laboratorium Sekolah</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span>Jam Operasional: Senin–Jumat, 07.00–17.00 WIB</span>
          <Link href="/cek" className="text-[#3478C9] hover:underline">
            Cek Status Pengajuan
          </Link>
        </div>
      </div>
    </footer>
  );
}
