"use client";

import * as React from "react";
import { useActionState } from "react";
import { AlertCircle, Lock, LogIn } from "lucide-react";
import { login, type LoginState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    login,
    {}
  );

  return (
    <Card className="shadow-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[#173B70] text-white">
          <Lock className="h-6 w-6" />
        </div>
        <CardTitle className="text-2xl">Login Admin PinjamLab</CardTitle>
        <CardDescription>
          Masukkan kata sandi administrator untuk mengelola ruangan dan permohonan
          peminjaman.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#991b1b]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{state.error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="password">Kata Sandi Admin</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi admin"
              required
            />
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isPending}>
            <LogIn className="h-4 w-4" />
            {isPending ? "Memverifikasi..." : "Masuk ke Dasbor"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
