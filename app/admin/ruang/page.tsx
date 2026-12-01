import { Suspense } from "react";
import type { Metadata } from "next";
import { getSemuaRuang } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { Card, CardContent } from "@/components/ui/card";
import { RuangManager } from "@/components/admin/ruang-manager";

export const metadata: Metadata = {
  title: "Kelola Ruang",
};

async function AdminRuangContent() {
  await requireAdmin();
  const { data: rooms, error } = await getSemuaRuang();

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
      </Card>
    );
  }

  return <RuangManager rooms={rooms} />;
}

export default function AdminRuangPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
          Kelola Ruangan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tambah ruangan baru, ubah informasi, aktifkan atau nonaktifkan ruangan.
          Ruangan nonaktif tidak tampil di halaman publik maupun pilihan pengajuan.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
        }
      >
        <AdminRuangContent />
      </Suspense>
    </div>
  );
}
