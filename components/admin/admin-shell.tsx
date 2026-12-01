"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, DoorOpen, LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";

const ADMIN_LINKS = [
  { href: "/admin", label: "Permohonan", icon: ClipboardList },
  { href: "/admin/ruang", label: "Kelola Ruang", icon: DoorOpen },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Admin (Desktop) / Bar Atas (Mobile & Tablet) */}
        <aside className="w-full shrink-0 lg:w-60">
          <div className="rounded-xl border border-[#d7e1ef] bg-white p-4 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-[#eef3fa] pb-3 text-sm font-semibold text-[#173B70]">
              <ShieldCheck className="h-4 w-4 text-[#3478C9]" />
              <span>Panel Admin</span>
            </div>

            <nav
              className="flex flex-wrap gap-1.5 lg:flex-col"
              aria-label="Navigasi admin"
            >
              {ADMIN_LINKS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#173B70] text-white"
                        : "text-slate-700 hover:bg-[#eaf0f8] hover:text-[#173B70]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[#eef3fa] pt-3">
              <form action={logout}>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </Button>
              </form>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
