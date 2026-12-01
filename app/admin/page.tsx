import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getAdminDashboardData } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import type { StatusPeminjaman } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { AdminPeminjamanTable } from "@/components/admin/admin-peminjaman-table";

export const metadata: Metadata = {
  title: "Dasbor Admin",
};

const STATUS_VALID = new Set<StatusPeminjaman>([
  "menunggu",
  "disetujui",
  "ditolak",
]);

const FILTER_TABS = [
  { label: "Semua", value: null, href: "/admin" },
  { label: "Menunggu", value: "menunggu", href: "/admin?status=menunggu" },
  { label: "Disetujui", value: "disetujui", href: "/admin?status=disetujui" },
  { label: "Ditolak", value: "ditolak", href: "/admin?status=ditolak" },
] as const;

async function AdminDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();

  const resolved = await searchParams;
  const statusFilter =
    resolved.status && STATUS_VALID.has(resolved.status as StatusPeminjaman)
      ? (resolved.status as StatusPeminjaman)
      : null;

  const { peminjaman, stats, error } = await getAdminDashboardData(statusFilter);

  const statCards = [
    { label: "Total Ruangan", value: stats.totalRuang, tone: "text-[#173B70]" },
    {
      label: "Total Permohonan",
      value: stats.totalPermohonan,
      tone: "text-[#3478C9]",
    },
    { label: "Menunggu", value: stats.menunggu, tone: "text-[#b45309]" },
    { label: "Disetujui", value: stats.disetujui, tone: "text-[#16A34A]" },
    { label: "Ditolak", value: stats.ditolak, tone: "text-[#DC2626]" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#173B70] sm:text-3xl">
          Dasbor Admin
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola permohonan peminjaman ruangan. Menyetujui satu jadwal otomatis
          menolak permohonan menunggu lain yang bentrok.
        </p>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={cn("mt-1 text-2xl font-bold", card.tone)}>
                {card.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Status via Link */}
      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter status permohonan">
        {FILTER_TABS.map((tab) => {
          const aktif = statusFilter === tab.value;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              className={cn(
                "inline-flex items-center rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                aktif
                  ? "border-[#173B70] bg-[#173B70] text-white"
                  : "border-[#d7e1ef] bg-white text-[#173B70] hover:bg-[#eaf0f8]"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {error ? (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5 text-sm text-amber-800">{error}</CardContent>
        </Card>
      ) : (
        <AdminPeminjamanTable items={peminjaman} />
      )}
    </div>
  );
}

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-white border border-[#d7e1ef]" />
          <div className="h-64 animate-pulse rounded-xl bg-white border border-[#d7e1ef]" />
        </div>
      }
    >
      <AdminDashboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}
