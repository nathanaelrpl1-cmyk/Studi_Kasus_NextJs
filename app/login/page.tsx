import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Login Admin",
};

async function LoginGate() {
  const session = await getSession();
  if (session) {
    redirect("/admin");
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl border border-[#d7e1ef] bg-white" />
        }
      >
        <LoginGate />
      </Suspense>
    </div>
  );
}
