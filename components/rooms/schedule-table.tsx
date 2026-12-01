import Link from "next/link";
import { CalendarX2 } from "lucide-react";
import type { JadwalPublik } from "@/lib/types";
import { formatJam, formatTanggalIndonesia } from "@/lib/waktu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { JenisRuangBadge } from "@/components/rooms/room-badges";

/**
 * Tabel jadwal publik untuk peminjaman berstatus 'disetujui'.
 * Sengaja tidak menerima atau menampilkan nama peminjam demi privasi.
 */
export function ScheduleTable({
  items,
  tampilkanRuang = true,
}: {
  items: JadwalPublik[];
  tampilkanRuang?: boolean;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd8ea] bg-white px-6 py-12 text-center">
        <CalendarX2 className="mb-3 h-10 w-10 text-slate-400" />
        <p className="text-base font-medium text-[#173B70]">Belum ada jadwal</p>
        <p className="mt-1 text-sm text-slate-500">
          Saat ini belum ada peminjaman yang disetujui untuk ditampilkan.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#d7e1ef] bg-white shadow-xs overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {tampilkanRuang && <TableHead>Ruangan</TableHead>}
            <TableHead>Tanggal</TableHead>
            <TableHead>Jam</TableHead>
            <TableHead>Keperluan Kegiatan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              {tampilkanRuang && (
                <TableCell className="font-medium text-[#173B70]">
                  <div className="flex flex-col gap-1">
                    {item.ruang ? (
                      <>
                        <Link
                          href={`/ruang/${item.ruang_id}`}
                          className="hover:underline"
                        >
                          {item.ruang.nama}
                        </Link>
                        <div>
                          <JenisRuangBadge jenis={item.ruang.jenis} />
                        </div>
                      </>
                    ) : (
                      <span>Ruang #{item.ruang_id}</span>
                    )}
                  </div>
                </TableCell>
              )}
              <TableCell className="whitespace-nowrap">
                {formatTanggalIndonesia(item.tanggal)}
              </TableCell>
              <TableCell className="whitespace-nowrap font-mono text-xs sm:text-sm">
                {formatJam(item.mulai)} – {formatJam(item.selesai)} WIB
              </TableCell>
              <TableCell>{item.keperluan}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
