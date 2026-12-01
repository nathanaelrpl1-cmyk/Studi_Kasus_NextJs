"use client";

import * as React from "react";
import { useActionState } from "react";
import { AlertCircle, SearchCheck } from "lucide-react";
import { cekStatusPeminjaman, type CekStatusState } from "@/actions/cek";
import { formatJam, formatTanggalIndonesia } from "@/lib/waktu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPeminjamanBadge } from "@/components/rooms/room-badges";

export function CekStatusForm() {
  const initialState: CekStatusState = {
    ok: false,
    values: { nomor: "", peminjam: "" },
  };

  const [nomor, setNomor] = React.useState("");
  const [peminjam, setPeminjam] = React.useState("");

  const [state, formAction, isPending] = useActionState(
    async (prevState: CekStatusState, formData: FormData) => {
      const res = await cekStatusPeminjaman(prevState, formData);
      if (res.values) {
        setNomor(res.values.nomor);
        setPeminjam(res.values.peminjam);
      }
      return res;
    },
    initialState
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cari Permohonan Peminjaman</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4" noValidate>
            {state.message && !state.ok && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3.5 text-sm text-[#991b1b]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{state.message}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nomor">Nomor Peminjaman</Label>
                <Input
                  id="nomor"
                  name="nomor"
                  type="number"
                  min={1}
                  placeholder="Contoh: 1"
                  value={nomor}
                  onChange={(e) => setNomor(e.target.value)}
                  required
                />
                {state.errors?.nomor && (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {state.errors.nomor}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="peminjam">Nama Peminjam</Label>
                <Input
                  id="peminjam"
                  name="peminjam"
                  type="text"
                  placeholder="Sesuai saat pengajuan"
                  value={peminjam}
                  onChange={(e) => setPeminjam(e.target.value)}
                  required
                />
                {state.errors?.peminjam && (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {state.errors.peminjam}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isPending}>
                <SearchCheck className="h-4 w-4" />
                {isPending ? "Memeriksa..." : "Periksa Status"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {state.ok && state.result && (
        <Card className="border-[#bfdbfe] shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-[#eef3fa]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Nomor Peminjaman #{state.result.id}
              </p>
              <CardTitle className="mt-1 text-xl">
                {state.result.ruangNama}
              </CardTitle>
            </div>
            <StatusPeminjamanBadge status={state.result.status} />
          </CardHeader>
          <CardContent className="space-y-3 pt-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Lokasi:</span>{" "}
                <strong className="text-slate-900">
                  {state.result.ruangLokasi}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Tanggal:</span>{" "}
                <strong className="text-slate-900">
                  {formatTanggalIndonesia(state.result.tanggal)}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Jam:</span>{" "}
                <strong className="font-mono text-slate-900">
                  {formatJam(state.result.mulai)} – {formatJam(state.result.selesai)}{" "}
                  WIB
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Keperluan:</span>{" "}
                <strong className="text-slate-900">{state.result.keperluan}</strong>
              </div>
            </div>

            {state.result.status === "ditolak" && state.result.alasanTolak && (
              <div className="mt-3 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3.5 text-sm text-[#991b1b]">
                <strong>Alasan Penolakan:</strong> {state.result.alasanTolak}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
