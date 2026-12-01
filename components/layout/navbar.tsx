import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck, LogOut, LogIn } from "lucide-react";
import { getSession } from "@/lib/session";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { NavbarClient } from "@/components/layout/navbar-client";

async function NavbarAuthControls() {
  const session = await getSession();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/admin">
          <Button variant="outline" size="sm">
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Button>
        </Link>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="sm" className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]">
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </form>
      </div>
    );
  }

  return (
    <Link href="/login">
      <Button variant="default" size="sm">
        <LogIn className="h-4 w-4" />
        Admin
      </Button>
    </Link>
  );
}

export function Navbar() {
  return (
    <NavbarClient
      authSlot={
        <Suspense
          fallback={
            <div className="h-9 w-24 animate-pulse rounded-lg bg-[#eaf0f8]" />
          }
        >
          <NavbarAuthControls />
        </Suspense>
      }
    />
  );
}
