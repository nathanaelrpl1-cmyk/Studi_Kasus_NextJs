import { Suspense } from "react";
import type { Metadata } from "next";
import { getRuangAktif } from "@/lib/data";
import { maxDate60DaysWIB, todayWIB } from "@/lib/waktu";
import { BookingForm } from "@/components/booking/booking-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Ajukan Peminjaman",
};

async function PinjamContent({
  searchParams,
}: {
  searchParams: Promise<{ ruang?: string }>;
}) {
  const [{ data: rooms, error }, resolvedSearch] = await Promise.all([
    getRuangAktif(),
    searchParams,
  ]);

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
      </Card>
    );
  }

  if (rooms.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-slate-600">
          Saat ini belum ada ruangan aktif yang dapat dipinjam.
        </CardContent>
      </Card>
    );
  }

  const preselected =
    resolvedSearch.ruang &&
    rooms.some((r) => String(r.id) === resolvedSearch.ruang)
      ? resolvedSearch.ruang
      : "";

  return (
    <BookingForm
      rooms={rooms}
      defaultRuangId={preselected}
      minDate={todayWIB()}
      maxDate={maxDate60DaysWIB()}
    />
  );
}

export default function PinjamPage(props: PageProps<"/pinjam">) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
          Formulir Pengajuan Peminjaman
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Lengkapi formulir di bawah ini. Seluruh aturan waktu, kapasitas, dan
          ketersediaan ruangan diperiksa di server.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
        }
      >
        <PinjamContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
