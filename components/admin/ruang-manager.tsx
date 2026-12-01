"use client";

import * as React from "react";
import { useActionState } from "react";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
import {
  hapusRuang,
  tambahRuang,
  toggleAktif,
  ubahRuang,
  type RuangFormValues,
  type TambahRuangState,
} from "@/actions/ruang";
import type { Ruang } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { JenisRuangBadge } from "@/components/rooms/room-badges";

export function RuangManager({ rooms }: { rooms: Ruang[] }) {
  const { showToast } = useToast();
  const [isPendingAction, startTransition] = React.useTransition();

  const initialAddValues: RuangFormValues = {
    nama: "",
    jenis: "lab",
    kapasitas: "",
    lokasi: "",
  };

  const [addValues, setAddValues] =
    React.useState<RuangFormValues>(initialAddValues);

  const [addState, addAction, isAdding] = useActionState<
    TambahRuangState,
    FormData
  >(
    async (prevState, formData) => {
      const res = await tambahRuang(prevState, formData);
      if (res.values) {
        setAddValues(res.values);
      }
      if (res.message) {
        showToast(res.message, res.ok ? "success" : "error");
      }
      return res;
    },
    { ok: false, values: initialAddValues }
  );

  // State dialog hapus
  const [deleteTarget, setDeleteTarget] = React.useState<Ruang | null>(null);

  // State dialog edit
  const [editTarget, setEditTarget] = React.useState<Ruang | null>(null);
  const [editValues, setEditValues] =
    React.useState<RuangFormValues>(initialAddValues);
  const [editErrors, setEditErrors] = React.useState<Record<string, string>>(
    {}
  );

  const openEditDialog = (ruang: Ruang) => {
    setEditTarget(ruang);
    setEditValues({
      nama: ruang.nama,
      jenis: ruang.jenis,
      kapasitas: String(ruang.kapasitas),
      lokasi: ruang.lokasi,
    });
    setEditErrors({});
  };

  const handleToggle = (ruang: Ruang) => {
    startTransition(async () => {
      const res = await toggleAktif(ruang.id, ruang.aktif);
      showToast(res.message, res.ok ? "success" : "error");
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    startTransition(async () => {
      const res = await hapusRuang(id);
      setDeleteTarget(null);
      showToast(res.message, res.ok ? "success" : "error");
    });
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editTarget) return;
    const fd = new FormData();
    fd.set("nama", editValues.nama);
    fd.set("jenis", editValues.jenis);
    fd.set("kapasitas", editValues.kapasitas);
    fd.set("lokasi", editValues.lokasi);

    const id = editTarget.id;
    startTransition(async () => {
      const res = await ubahRuang(id, fd);
      if (res.ok) {
        setEditTarget(null);
        setEditErrors({});
        showToast(res.message, "success");
      } else {
        setEditErrors(res.errors ?? {});
        showToast(res.message, "error");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Formulir Tambah Ruangan */}
      <Card>
        <CardHeader>
          <CardTitle>Tambah Ruangan Baru</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={addAction} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="nama">Nama Ruangan</Label>
              <Input
                id="nama"
                name="nama"
                placeholder="Contoh: Lab Bahasa"
                value={addValues.nama}
                onChange={(e) =>
                  setAddValues((p) => ({ ...p, nama: e.target.value }))
                }
                required
              />
              {addState.errors?.nama && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {addState.errors.nama}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jenis">Jenis Ruangan</Label>
              <Select
                id="jenis"
                name="jenis"
                value={addValues.jenis}
                onChange={(e) =>
                  setAddValues((p) => ({ ...p, jenis: e.target.value }))
                }
                required
              >
                <option value="lab">Laboratorium</option>
                <option value="kelas">Ruang Kelas</option>
                <option value="aula">Aula</option>
              </Select>
              {addState.errors?.jenis && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {addState.errors.jenis}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="kapasitas">Kapasitas (orang)</Label>
              <Input
                id="kapasitas"
                name="kapasitas"
                type="number"
                min={1}
                placeholder="30"
                value={addValues.kapasitas}
                onChange={(e) =>
                  setAddValues((p) => ({ ...p, kapasitas: e.target.value }))
                }
                required
              />
              {addState.errors?.kapasitas && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {addState.errors.kapasitas}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lokasi">Lokasi</Label>
              <Input
                id="lokasi"
                name="lokasi"
                placeholder="Gedung A Lantai 1"
                value={addValues.lokasi}
                onChange={(e) =>
                  setAddValues((p) => ({ ...p, lokasi: e.target.value }))
                }
                required
              />
              {addState.errors?.lokasi && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {addState.errors.lokasi}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <Button type="submit" disabled={isAdding}>
                <Plus className="h-4 w-4" />
                {isAdding ? "Menyimpan..." : "Tambah Ruangan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Daftar Seluruh Ruangan */}
      <div className="rounded-xl border border-[#d7e1ef] bg-white shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nama Ruangan</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Kapasitas</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-slate-500">
                  Belum ada ruangan terdaftar.
                </TableCell>
              </TableRow>
            ) : (
              rooms.map((ruang) => (
                <TableRow key={ruang.id}>
                  <TableCell className="font-mono text-xs text-slate-500">
                    #{ruang.id}
                  </TableCell>
                  <TableCell className="font-semibold text-[#173B70]">
                    {ruang.nama}
                  </TableCell>
                  <TableCell>
                    <JenisRuangBadge jenis={ruang.jenis} />
                  </TableCell>
                  <TableCell>{ruang.kapasitas} orang</TableCell>
                  <TableCell>{ruang.lokasi}</TableCell>
                  <TableCell>
                    <Badge variant={ruang.aktif ? "success" : "destructive"}>
                      {ruang.aktif ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPendingAction}
                        onClick={() => openEditDialog(ruang)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Ubah
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={ruang.aktif ? "outline" : "success"}
                        disabled={isPendingAction}
                        onClick={() => handleToggle(ruang)}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {ruang.aktif ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={isPendingAction}
                        onClick={() => setDeleteTarget(ruang)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialog Konfirmasi Hapus */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isPendingAction) setDeleteTarget(null);
        }}
      >
        <DialogContent
          onClose={() => {
            if (!isPendingAction) setDeleteTarget(null);
          }}
        >
          <DialogHeader>
            <DialogTitle>Hapus Ruangan?</DialogTitle>
            <DialogDescription>
              Anda akan menghapus ruangan{" "}
              <strong>{deleteTarget?.nama}</strong>. Ruangan yang pernah
              dipinjam tidak dapat dihapus demi menjaga integritas riwayat.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPendingAction}
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPendingAction}
              onClick={handleConfirmDelete}
            >
              {isPendingAction ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Ubah Informasi Ruangan */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open && !isPendingAction) setEditTarget(null);
        }}
      >
        <DialogContent
          onClose={() => {
            if (!isPendingAction) setEditTarget(null);
          }}
        >
          <DialogHeader>
            <DialogTitle>Ubah Informasi Ruangan</DialogTitle>
            <DialogDescription>
              Perbarui nama, jenis, kapasitas, atau lokasi ruangan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit_nama">Nama Ruangan</Label>
              <Input
                id="edit_nama"
                value={editValues.nama}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, nama: e.target.value }))
                }
                required
              />
              {editErrors.nama && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {editErrors.nama}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_jenis">Jenis Ruangan</Label>
              <Select
                id="edit_jenis"
                value={editValues.jenis}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, jenis: e.target.value }))
                }
              >
                <option value="lab">Laboratorium</option>
                <option value="kelas">Ruang Kelas</option>
                <option value="aula">Aula</option>
              </Select>
              {editErrors.jenis && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {editErrors.jenis}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_kapasitas">Kapasitas</Label>
              <Input
                id="edit_kapasitas"
                type="number"
                min={1}
                value={editValues.kapasitas}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, kapasitas: e.target.value }))
                }
                required
              />
              {editErrors.kapasitas && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {editErrors.kapasitas}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit_lokasi">Lokasi</Label>
              <Input
                id="edit_lokasi"
                value={editValues.lokasi}
                onChange={(e) =>
                  setEditValues((p) => ({ ...p, lokasi: e.target.value }))
                }
                required
              />
              {editErrors.lokasi && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {editErrors.lokasi}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPendingAction}
                onClick={() => setEditTarget(null)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isPendingAction}>
                {isPendingAction ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
