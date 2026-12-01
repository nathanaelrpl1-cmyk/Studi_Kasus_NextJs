import { Badge } from "@/components/ui/badge";
import {
  LABEL_JENIS_RUANG,
  LABEL_STATUS_PEMINJAMAN,
  type JenisRuang,
  type StatusPeminjaman,
} from "@/lib/types";

export function JenisRuangBadge({ jenis }: { jenis: JenisRuang }) {
  const variant =
    jenis === "lab" ? "info" : jenis === "aula" ? "secondary" : "outline";
  return <Badge variant={variant}>{LABEL_JENIS_RUANG[jenis]}</Badge>;
}

export function StatusPeminjamanBadge({
  status,
}: {
  status: StatusPeminjaman;
}) {
  const variant =
    status === "disetujui"
      ? "success"
      : status === "ditolak"
        ? "destructive"
        : "warning";
  return <Badge variant={variant}>{LABEL_STATUS_PEMINJAMAN[status]}</Badge>;
}
