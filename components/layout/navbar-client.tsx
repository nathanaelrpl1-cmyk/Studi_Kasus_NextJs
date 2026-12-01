"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/ruang", label: "Ruang" },
  { href: "/peminjaman", label: "Jadwal" },
  { href: "/pinjam", label: "Ajukan Peminjaman" },
  { href: "/cek", label: "Cek Status" },
];

export function NavbarClient({
  authSlot,
}: {
  authSlot: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#d7e1ef] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold text-[#173B70] tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#173B70] text-white shadow-xs">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-lg">PinjamLab</span>
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-[#eaf0f8] text-[#173B70]"
                  : "text-slate-600 hover:bg-[#f5f8fc] hover:text-[#173B70]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">{authSlot}</div>

        {/* Tombol menu mobile/tablet */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={menuOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#d7e1ef] text-[#173B70] hover:bg-[#f5f8fc] lg:hidden cursor-pointer"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile/Tablet */}
      {menuOpen && (
        <div className="border-t border-[#d7e1ef] bg-white px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-[#eaf0f8] text-[#173B70]"
                    : "text-slate-700 hover:bg-[#f5f8fc]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-[#e5ecf5] pt-3 flex flex-wrap items-center gap-2">
            {authSlot}
          </div>
        </div>
      )}
    </header>
  );
}
