import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, MapPin, Users } from "lucide-react";
import { getJadwalRuangDisetujui, getRuangById } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JenisRuangBadge } from "@/components/rooms/room-badges";
import { ScheduleTable } from "@/components/rooms/schedule-table";

export const metadata: Metadata = {
  title: "Detail Ruangan",
};

async function RuangDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Pastikan ID berupa bilangan bulat positif sebelum kueri ke basis data
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const ruangId = Number(id);
  if (!Number.isSafeInteger(ruangId) || ruangId <= 0) {
    notFound();
  }

  const ruang = await getRuangById(ruangId);
  if (!ruang) {
    notFound();
  }

  const { data: jadwal, error } = await getJadwalRuangDisetujui(ruang.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/ruang"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3478C9] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Ruangan
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <JenisRuangBadge jenis={ruang.jenis} />
              <Badge variant={ruang.aktif ? "success" : "destructive"}>
                {ruang.aktif ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
            <CardTitle className="text-2xl sm:text-3xl">{ruang.nama}</CardTitle>
          </div>

          {ruang.aktif ? (
            <Link href={`/pinjam?ruang=${ruang.id}`}>
              <Button size="lg">
                <CalendarPlus className="h-4 w-4" />
                Ajukan Peminjaman
              </Button>
            </Link>
          ) : (
            <Button size="lg" disabled>
              Ruangan Sedang Nonaktif
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid gap-4 border-t border-[#eef3fa] pt-5 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 text-sm text-slate-700">
            <Users className="h-5 w-5 text-[#3478C9]" />
            <span>
              <strong>Kapasitas Maksimal:</strong> {ruang.kapasitas} orang
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-slate-700">
            <MapPin className="h-5 w-5 text-[#3478C9]" />
            <span>
              <strong>Lokasi:</strong> {ruang.lokasi}
            </span>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold text-[#173B70]">
            Jadwal Disetujui (Mulai Hari Ini)
          </h2>
          <p className="text-sm text-slate-600">
            Slot waktu di bawah ini sudah terisi. Jam yang menempel (misal selesai
            11:00 dan mulai 11:00) tetap dapat diajukan.
          </p>
        </div>

        {error ? (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
          </Card>
        ) : (
          <ScheduleTable items={jadwal} tampilkanRuang={false} />
        )}
      </section>
    </div>
  );
}

export default function RuangDetailPage(props: PageProps<"/ruang/[id]">) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-44 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
            <div className="h-52 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
          </div>
        }
      >
        <RuangDetailContent params={props.params} />
      </Suspense>
    </div>
  );
}
