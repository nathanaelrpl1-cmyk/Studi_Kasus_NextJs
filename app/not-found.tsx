import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GlobalNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Card className="text-center">
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eaf0f8] text-[#173B70]">
            <FileQuestion className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#173B70]">
            Halaman Tidak Ditemukan (404)
          </h1>
          <p className="text-sm text-slate-600">
            Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
          </p>
          <Link href="/">
            <Button>Kembali ke Beranda</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
