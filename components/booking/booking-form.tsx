"use client";

import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { CheckCircle2, AlertTriangle, SearchCheck, Send } from "lucide-react";
import { ajukanPeminjaman, type PinjamActionState, type PinjamFormValues } from "@/actions/pinjam";
import type { Ruang } from "@/lib/types";
import { LABEL_JENIS_RUANG } from "@/lib/types";
import { formatTanggalIndonesia } from "@/lib/waktu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface BookingFormProps {
  rooms: Ruang[];
  defaultRuangId?: string;
  minDate: string;
  maxDate: string;
}

export function BookingForm({
  rooms,
  defaultRuangId = "",
  minDate,
  maxDate,
}: BookingFormProps) {
  const initialValues: PinjamFormValues = {
    ruang_id: defaultRuangId,
    tanggal: "",
    mulai: "08:00",
    selesai: "10:00",
    jumlah_orang: "",
    peminjam: "",
    keperluan: "",
  };

  const initialState: PinjamActionState = {
    ok: false,
    values: initialValues,
  };

  // State terkontrol agar nilai isian tidak hilang ketika terjadi galat validasi
  const [formValues, setFormValues] = React.useState<PinjamFormValues>(
    initialValues
  );
  const [showSuccess, setShowSuccess] = React.useState(false);

  const [state, formAction, isPending] = useActionState(
    async (prevState: PinjamActionState, formData: FormData) => {
      const res = await ajukanPeminjaman(prevState, formData);
      if (res.ok) {
        setFormValues(initialValues);
        setShowSuccess(true);
      } else if (res.values) {
        setFormValues(res.values);
      }
      return res;
    },
    initialState
  );

  const updateField = (field: keyof PinjamFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  if (showSuccess && state.ok && state.booking) {
    return (
      <Card className="border-[#bbf7d0] bg-white shadow-sm">
        <CardHeader className="border-b border-[#e5f6ea] bg-[#f0fdf4] rounded-t-xl">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-[#16A34A]" />
            <div>
              <CardTitle className="text-xl text-[#14532d]">
                Permohonan Peminjaman Berhasil Dikirim
              </CardTitle>
              <p className="text-sm text-[#166534]">
                Permohonan Anda sedang menunggu persetujuan admin sekolah.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 p-6">
          <div className="rounded-xl border border-[#d7e1ef] bg-[#f5f8fc] p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nomor Peminjaman Anda
            </p>
            <p className="mt-1 font-mono text-3xl font-bold text-[#173B70]">
              #{state.booking.id}
            </p>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-slate-500">Ruangan:</span>{" "}
              <strong className="text-slate-900">{state.booking.ruangNama}</strong>
            </div>
            <div>
              <span className="text-slate-500">Nama Peminjam:</span>{" "}
              <strong className="text-slate-900">{state.booking.peminjam}</strong>
            </div>
            <div>
              <span className="text-slate-500">Tanggal:</span>{" "}
              <strong className="text-slate-900">
                {formatTanggalIndonesia(state.booking.tanggal)}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Jam:</span>{" "}
              <strong className="text-slate-900">
                {state.booking.mulai} – {state.booking.selesai} WIB
              </strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500">Keperluan:</span>{" "}
              <strong className="text-slate-900">{state.booking.keperluan}</strong>
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            <strong>Penting:</strong> Catat <strong>Nomor Peminjaman (#{state.booking.id})</strong>{" "}
            dan <strong>Nama Peminjam ({state.booking.peminjam})</strong> untuk memeriksa
            status permohonan di halaman Cek Status.
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/cek">
              <Button>
                <SearchCheck className="h-4 w-4" />
                Cek Status Sekarang
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowSuccess(false)}
            >
              Ajukan Peminjaman Lain
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Isi Data Peminjaman</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5" noValidate>
          {state.message && !state.ok && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3.5 text-sm text-[#991b1b]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{state.message}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Pilihan Ruang Aktif */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ruang_id">Ruangan (Aktif)</Label>
              <Select
                id="ruang_id"
                name="ruang_id"
                value={formValues.ruang_id}
                onChange={(e) => updateField("ruang_id", e.target.value)}
                required
              >
                <option value="">-- Pilih Ruangan --</option>
                {rooms.map((room) => (
                  <option key={room.id} value={String(room.id)}>
                    {room.nama} ({LABEL_JENIS_RUANG[room.jenis]} — Maks.{" "}
                    {room.kapasitas} orang)
                  </option>
                ))}
              </Select>
              {state.errors?.ruang_id && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.ruang_id}
                </p>
              )}
            </div>

            {/* Tanggal */}
            <div className="space-y-1.5">
              <Label htmlFor="tanggal">Tanggal Peminjaman</Label>
              <Input
                id="tanggal"
                name="tanggal"
                type="date"
                min={minDate}
                max={maxDate}
                value={formValues.tanggal}
                onChange={(e) => updateField("tanggal", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                Hari kerja (Senin–Jumat), maksimal 60 hari ke depan.
              </p>
              {state.errors?.tanggal && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.tanggal}
                </p>
              )}
            </div>

            {/* Jumlah Orang */}
            <div className="space-y-1.5">
              <Label htmlFor="jumlah_orang">Jumlah Orang</Label>
              <Input
                id="jumlah_orang"
                name="jumlah_orang"
                type="number"
                min={1}
                placeholder="Contoh: 25"
                value={formValues.jumlah_orang}
                onChange={(e) => updateField("jumlah_orang", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                Tidak boleh melebihi kapasitas ruangan.
              </p>
              {state.errors?.jumlah_orang && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.jumlah_orang}
                </p>
              )}
            </div>

            {/* Jam Mulai */}
            <div className="space-y-1.5">
              <Label htmlFor="mulai">Jam Mulai</Label>
              <Input
                id="mulai"
                name="mulai"
                type="time"
                min="07:00"
                max="17:00"
                value={formValues.mulai}
                onChange={(e) => updateField("mulai", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">Jam operasional: 07:00–17:00.</p>
              {state.errors?.mulai && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.mulai}
                </p>
              )}
            </div>

            {/* Jam Selesai */}
            <div className="space-y-1.5">
              <Label htmlFor="selesai">Jam Selesai</Label>
              <Input
                id="selesai"
                name="selesai"
                type="time"
                min="07:00"
                max="17:00"
                value={formValues.selesai}
                onChange={(e) => updateField("selesai", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">Maksimal durasi 3 jam.</p>
              {state.errors?.selesai && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.selesai}
                </p>
              )}
            </div>

            {/* Nama Peminjam */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="peminjam">Nama Peminjam</Label>
              <Input
                id="peminjam"
                name="peminjam"
                type="text"
                minLength={3}
                maxLength={40}
                placeholder="Contoh: Budi Santoso"
                value={formValues.peminjam}
                onChange={(e) => updateField("peminjam", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                3–40 karakter. Digunakan untuk verifikasi saat Cek Status.
              </p>
              {state.errors?.peminjam && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.peminjam}
                </p>
              )}
            </div>

            {/* Keperluan */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="keperluan">Keperluan Kegiatan</Label>
              <Textarea
                id="keperluan"
                name="keperluan"
                minLength={5}
                maxLength={120}
                placeholder="Contoh: Praktikum Pemrograman Web Kelas XI RPL"
                value={formValues.keperluan}
                onChange={(e) => updateField("keperluan", e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">5–120 karakter.</p>
              {state.errors?.keperluan && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {state.errors.keperluan}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button type="submit" size="lg" disabled={isPending}>
              <Send className="h-4 w-4" />
              {isPending ? "Mengirim Permohonan..." : "Kirim Permohonan"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
