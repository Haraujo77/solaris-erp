"use client";

import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/auth-types";
import { AppShell } from "./app-shell";

export function ShellGate({
  children,
  user,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
}) {
  const pathname = usePathname();
  if (pathname === "/login") {
    return <>{children}</>;
  }
  return <AppShell user={user}>{children}</AppShell>;
}
