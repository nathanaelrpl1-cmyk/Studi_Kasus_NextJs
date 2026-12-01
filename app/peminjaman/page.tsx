import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { getJadwalPublik } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScheduleTable } from "@/components/rooms/schedule-table";

export const metadata: Metadata = {
  title: "Jadwal Peminjaman Publik",
};

async function PeminjamanListContent() {
  const { data: jadwal, error } = await getJadwalPublik();

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
      </Card>
    );
  }

  return <ScheduleTable items={jadwal} tampilkanRuang={true} />;
}

export default function PeminjamanPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
            Jadwal Peminjaman Publik
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seluruh jadwal peminjaman ruangan yang telah disetujui. Nama peminjam
            disembunyikan demi menjaga privasi.
          </p>
        </div>
        <Link href="/pinjam">
          <Button>
            <CalendarPlus className="h-4 w-4" />
            Ajukan Peminjaman
          </Button>
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
        }
      >
        <PeminjamanListContent />
      </Suspense>
    </div>
  );
}
