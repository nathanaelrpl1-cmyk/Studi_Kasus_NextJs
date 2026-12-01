import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getRuangAktif, parseJenisRuang } from "@/lib/data";
import { cn } from "@/lib/utils";
import { RoomCard } from "@/components/rooms/room-card";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Daftar Ruangan",
};

const FILTER_OPTIONS = [
  { label: "Semua", value: null, href: "/ruang" },
  { label: "Laboratorium", value: "lab", href: "/ruang?jenis=lab" },
  { label: "Ruang Kelas", value: "kelas", href: "/ruang?jenis=kelas" },
  { label: "Aula", value: "aula", href: "/ruang?jenis=aula" },
] as const;

async function RuangListContent({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string }>;
}) {
  const resolved = await searchParams;
  const jenisAktif = parseJenisRuang(resolved.jenis);
  const { data: rooms, error } = await getRuangAktif(jenisAktif);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter jenis ruang">
        {FILTER_OPTIONS.map((opt) => {
          const aktif = jenisAktif === opt.value;
          return (
            <Link
              key={opt.label}
              href={opt.href}
              className={cn(
                "inline-flex items-center rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                aktif
                  ? "border-[#173B70] bg-[#173B70] text-white"
                  : "border-[#d7e1ef] bg-white text-[#173B70] hover:bg-[#eaf0f8]"
              )}
            >
              {opt.label}
            </Link>
          );
        })}
      </div>

      {error ? (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
        </Card>
      ) : rooms.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-600">
            Tidak ada ruangan aktif untuk kategori yang dipilih.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((ruang) => (
            <RoomCard key={ruang.id} ruang={ruang} />
          ))}
        </div>
      )}
    </>
  );
}

export default function RuangPage(props: PageProps<"/ruang">) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
          Daftar Ruangan Aktif
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pilih kategori untuk menyaring ruangan atau buka detail untuk melihat jadwal yang tersedia.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-9 w-24 animate-pulse rounded-lg bg-[#e2eaf4]"
                />
              ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-48 animate-pulse rounded-xl border border-[#d7e1ef] bg-white"
                />
              ))}
            </div>
          </div>
        }
      >
        <RuangListContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
