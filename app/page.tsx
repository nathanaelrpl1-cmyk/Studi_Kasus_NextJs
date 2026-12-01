import { Suspense } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarCheck2,
  CalendarPlus,
  SearchCheck,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { getJadwalPublik, getRuangAktif } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RoomCard } from "@/components/rooms/room-card";
import { ScheduleTable } from "@/components/rooms/schedule-table";

function SectionSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-48 animate-pulse rounded-xl border border-[#d7e1ef] bg-white"
        />
      ))}
    </div>
  );
}

async function ActiveRoomsSection() {
  const { data: rooms, error } = await getRuangAktif();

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
          Belum ada ruangan aktif yang tersedia.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((ruang) => (
        <RoomCard key={ruang.id} ruang={ruang} />
      ))}
    </div>
  );
}

async function ApprovedSchedulePreview() {
  const { data: jadwal, error } = await getJadwalPublik(6);

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
      </Card>
    );
  }

  return <ScheduleTable items={jadwal} tampilkanRuang={true} />;
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero / Sambutan Singkat */}
      <section className="rounded-2xl bg-gradient-to-br from-[#173B70] via-[#1f4d8f] to-[#3478C9] p-6 text-white shadow-md sm:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            Sistem Peminjaman Ruang &amp; Laboratorium Sekolah
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            PinjamLab — Kelola Peminjaman Ruang Secara Tertib dan Bebas Bentrok
          </h1>
          <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
            Temukan ketersediaan laboratorium komputer, lab IPA, ruang kelas, dan
            aula sekolah dengan mudah. Ajukan permohonan peminjaman secara daring
            dan pantau status persetujuannya secara transparan.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/pinjam">
              <Button
                size="lg"
                className="bg-white text-[#173B70] hover:bg-blue-50 font-semibold"
              >
                <CalendarPlus className="h-4 w-4" />
                Ajukan Peminjaman
              </Button>
            </Link>
            <Link href="/ruang">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Building2 className="h-4 w-4" />
                Lihat Ruangan
              </Button>
            </Link>
            <Link href="/cek">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/15 hover:text-white"
              >
                <SearchCheck className="h-4 w-4" />
                Cek Status
              </Button>
            </Link>
          </div>
        </div>
        <div className="mt-6 grid gap-3 border-t border-white/15 pt-5 text-xs text-blue-100 sm:grid-cols-3 sm:text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Jam Operasional: Senin–Jumat, 07.00–17.00</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="h-4 w-4 shrink-0" />
            <span>Durasi maksimal 3 jam per peminjaman</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Pencegahan jadwal bertumpuk otomatis</span>
          </div>
        </div>
      </section>

      {/* Daftar Ruang Aktif */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#173B70] sm:text-2xl">
              Daftar Ruangan Tersedia
            </h2>
            <p className="text-sm text-slate-600">
              Ruangan aktif yang dapat diajukan untuk kegiatan belajar dan acara sekolah.
            </p>
          </div>
          <Link href="/ruang">
            <Button variant="outline" size="sm">
              Filter Semua Ruang
            </Button>
          </Link>
        </div>

        <Suspense fallback={<SectionSkeleton />}>
          <ActiveRoomsSection />
        </Suspense>
      </section>

      {/* Ringkasan Jadwal Disetujui */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#173B70] sm:text-2xl">
              Jadwal Peminjaman Disetujui
            </h2>
            <p className="text-sm text-slate-600">
              Jadwal kegiatan terverifikasi. Data pribadi peminjam tidak ditampilkan.
            </p>
          </div>
          <Link href="/peminjaman">
            <Button variant="outline" size="sm">
              Lihat Semua Jadwal
            </Button>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="h-48 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
          }
        >
          <ApprovedSchedulePreview />
        </Suspense>
      </section>
    </div>
  );
}
