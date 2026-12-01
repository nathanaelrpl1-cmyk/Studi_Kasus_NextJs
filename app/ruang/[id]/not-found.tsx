import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function RuangNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Card className="text-center">
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eaf0f8] text-[#173B70]">
            <SearchX className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#173B70]">
            Ruangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-slate-600">
            Maaf, ruangan yang Anda cari tidak tersedia atau alamat tautan tidak valid.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/ruang">
              <Button>Lihat Daftar Ruangan</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Kembali ke Beranda</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
