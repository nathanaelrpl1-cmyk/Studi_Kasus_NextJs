import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: {
    default: "PinjamLab — Peminjaman Ruang & Laboratorium Sekolah",
    template: "%s | PinjamLab",
  },
  description:
    "Sistem informasi peminjaman ruang kelas, laboratorium, dan aula sekolah secara terintegrasi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#F5F8FC] text-slate-900">
        <ToastProvider>
          <Suspense
            fallback={
              <header className="h-16 border-b border-[#d7e1ef] bg-white" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
