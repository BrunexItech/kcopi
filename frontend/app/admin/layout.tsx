"use client";

import { usePathname } from "next/navigation";
import AdminShell from "@/components/AdminShell";

// Hosting AdminShell here (instead of each page wrapping itself in it) keeps
// the header/nav and auth check mounted across admin navigations, so
// switching pages no longer flashes "Checking session..." and remounts the
// whole shell on every click.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }
  return <AdminShell>{children}</AdminShell>;
}
