import Link from "next/link";
import { MapPin, Users, ArrowRight, CalendarPlus } from "lucide-react";
import type { Ruang } from "@/lib/types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JenisRuangBadge } from "@/components/rooms/room-badges";

export function RoomCard({ ruang }: { ruang: Ruang }) {
  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <JenisRuangBadge jenis={ruang.jenis} />
            <Badge variant={ruang.aktif ? "success" : "destructive"}>
              {ruang.aktif ? "Aktif" : "Nonaktif"}
            </Badge>
          </div>
          <CardTitle className="pt-2 text-lg">{ruang.nama}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#3478C9]" />
            <span>Kapasitas: {ruang.kapasitas} orang</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#3478C9]" />
            <span>{ruang.lokasi}</span>
          </div>
        </CardContent>
      </div>
      <CardFooter className="flex flex-wrap gap-2 pt-3 border-t border-[#eef3fa]">
        <Link href={`/ruang/${ruang.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            Detail &amp; Jadwal
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
        {ruang.aktif && (
          <Link href={`/pinjam?ruang=${ruang.id}`}>
            <Button variant="secondary" size="sm">
              <CalendarPlus className="h-3.5 w-3.5" />
              Pinjam
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
