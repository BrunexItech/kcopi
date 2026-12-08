"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import NotificationBell from "@/components/NotificationBell";
import ConfirmProvider from "@/components/ConfirmDialog";
import { adminApi } from "@/lib/api";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/destinations", label: "Destinations" },
  { href: "/admin/tours", label: "Tours" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/media", label: "Media Library" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/poster", label: "QR Poster" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!adminApi.isAuthed()) {
      router.replace("/admin/login");
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) {
    return <div className="container-page py-24 text-center text-[var(--color-ink-soft)]">Checking session…</div>;
  }

  return (
    <ConfirmProvider>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "var(--color-surface)",
          color: "var(--color-ink)",
          border: "1px solid var(--color-line)",
          boxShadow: "0 10px 30px -10px rgba(0,0,0,0.25)",
          fontSize: "0.875rem",
        },
        success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
        error: { iconTheme: { primary: "#dc2626", secondary: "#fff" } },
      }}
    />
    <div className="min-h-screen bg-[var(--color-bg-alt)]">
      <div className="border-b border-[var(--color-line)] bg-[var(--color-primary-dark)] text-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-4 lg:gap-8">
            <Link href="/admin" className="flex-shrink-0 font-[var(--font-display)] text-lg font-bold">
              Kcopi Global Admin
            </Link>
            <nav className="hidden min-w-0 flex-1 items-center gap-4 overflow-x-auto sm:flex lg:gap-6">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex-shrink-0 whitespace-nowrap text-sm font-medium ${pathname === l.href ? "text-[var(--color-gold)]" : "text-white/80 hover:text-white"}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-shrink-0 items-center gap-3 lg:gap-5">
            <NotificationBell />
            <button
              onClick={() => {
                adminApi.logout();
                router.replace("/admin/login");
              }}
              className="flex-shrink-0 whitespace-nowrap rounded-full border border-white/30 px-4 py-1.5 text-sm"
            >
              Log out
            </button>
          </div>
        </div>
        <nav className="flex gap-5 overflow-x-auto px-6 pb-3 sm:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap text-sm font-medium ${pathname === l.href ? "text-[var(--color-gold)]" : "text-white/80"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container-page py-10">{children}</div>
    </div>
    </ConfirmProvider>
  );
}
