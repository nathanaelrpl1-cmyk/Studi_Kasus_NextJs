"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { setujuiPermohonan, tolakPermohonan } from "@/actions/admin";
import type { PeminjamanAdmin } from "@/lib/types";
import { formatJam, formatTanggalIndonesia, formatWaktuWIB } from "@/lib/waktu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { StatusPeminjamanBadge } from "@/components/rooms/room-badges";

export function AdminPeminjamanTable({ items }: { items: PeminjamanAdmin[] }) {
  const { showToast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [activeId, setActiveId] = React.useState<number | null>(null);

  const [rejectTarget, setRejectTarget] = React.useState<PeminjamanAdmin | null>(
    null
  );
  const [alasan, setAlasan] = React.useState("");
  const [alasanError, setAlasanError] = React.useState<string | null>(null);

  const handleApprove = (id: number) => {
    setActiveId(id);
    startTransition(async () => {
      const res = await setujuiPermohonan(id);
      setActiveId(null);
      showToast(res.message, res.ok ? "success" : "error");
    });
  };

  const openRejectDialog = (item: PeminjamanAdmin) => {
    setRejectTarget(item);
    setAlasan("");
    setAlasanError(null);
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;

    const trimmed = alasan.trim();
    if (trimmed.length < 5) {
      setAlasanError("Alasan penolakan wajib diisi minimal 5 karakter.");
      return;
    }

    const targetId = rejectTarget.id;
    setActiveId(targetId);
    startTransition(async () => {
      const res = await tolakPermohonan(targetId, trimmed);
      setActiveId(null);
      if (res.ok) {
        setRejectTarget(null);
        setAlasan("");
        setAlasanError(null);
        showToast(res.message, "success");
      } else {
        setAlasanError(res.message);
        showToast(res.message, "error");
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#cbd8ea] bg-white px-6 py-12 text-center text-sm text-slate-600">
        Belum ada permohonan peminjaman pada filter ini.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-[#d7e1ef] bg-white shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No.</TableHead>
              <TableHead>Ruang</TableHead>
              <TableHead>Peminjam</TableHead>
              <TableHead>Tanggal &amp; Jam</TableHead>
              <TableHead>Orang</TableHead>
              <TableHead>Keperluan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => {
              const busy = isPending && activeId === item.id;
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-mono font-semibold text-[#173B70]">
                    #{item.id}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">
                    {item.ruang?.nama ?? `Ruang #${item.ruang_id}`}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">
                    {item.peminjam}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="text-slate-800">
                      {formatTanggalIndonesia(item.tanggal)}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {formatJam(item.mulai)} – {formatJam(item.selesai)} WIB
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {item.jumlah_orang} org
                  </TableCell>
                  <TableCell className="min-w-[200px]">
                    <p>{item.keperluan}</p>
                    {item.status === "ditolak" && item.alasan_tolak && (
                      <p className="mt-1 text-xs text-[#DC2626]">
                        Alasan: {item.alasan_tolak}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <StatusPeminjamanBadge status={item.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-slate-500">
                    {formatWaktuWIB(item.dibuat)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {item.status === "menunggu" ? (
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="success"
                          disabled={busy || isPending}
                          onClick={() => handleApprove(item.id)}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {busy ? "Proses..." : "Setujui"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={busy || isPending}
                          onClick={() => openRejectDialog(item)}
                        >
                          <X className="h-3.5 w-3.5" />
                          Tolak
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Selesai</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Dialog Shadcn untuk input alasan penolakan */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !isPending) setRejectTarget(null);
        }}
      >
        <DialogContent
          onClose={() => {
            if (!isPending) setRejectTarget(null);
          }}
        >
          <DialogHeader>
            <DialogTitle>Tolak Permohonan #{rejectTarget?.id}</DialogTitle>
            <DialogDescription>
              Berikan alasan penolakan yang jelas untuk peminjam{" "}
              <strong>{rejectTarget?.peminjam}</strong> (minimal 5 karakter).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="alasan_tolak">Alasan Penolakan</Label>
              <Textarea
                id="alasan_tolak"
                value={alasan}
                onChange={(e) => {
                  setAlasan(e.target.value);
                  if (alasanError) setAlasanError(null);
                }}
                placeholder="Contoh: Ruangan sedang dalam perbaikan proyektor."
                minLength={5}
                required
              />
              {alasanError && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {alasanError}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setRejectTarget(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending ? "Menolak..." : "Konfirmasi Tolak"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
