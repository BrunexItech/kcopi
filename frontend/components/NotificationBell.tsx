"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { adminApi } from "@/lib/api";

const POLL_MS = 20000;

export default function NotificationBell() {
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    function poll() {
      adminApi
        .listEnquiries()
        .then((enquiries) => {
          if (!cancelled) setNewCount(enquiries.filter((e) => e.status === "new").length);
        })
        .catch(() => {});
    }

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <Link href="/admin/enquiries" className="relative text-white/80 hover:text-white" aria-label="Enquiries">
      <Icon name="bell" className="h-6 w-6" />
      {newCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[var(--color-gold)] px-1 text-[11px] font-bold leading-none text-[var(--color-primary-dark)]">
          {newCount > 9 ? "9+" : newCount}
        </span>
      )}
    </Link>
  );
}
