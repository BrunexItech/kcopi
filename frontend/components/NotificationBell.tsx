"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { adminApi } from "@/lib/api";

const POLL_MS = 20000;
const SEEN_KEY = "tt_admin_enquiries_seen_at";
const SEEN_EVENT = "admin-enquiries-seen";

function getSeenAt(): number {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(SEEN_KEY);
  return raw ? Date.parse(raw) || 0 : 0;
}

// Called by the Enquiries page whenever it loads, so opening (not just
// resolving) an enquiry clears the badge — the badge tracks "seen", not
// "contacted/closed", which is a separate workflow status.
export function markEnquiriesSeen() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SEEN_KEY, new Date().toISOString());
  window.dispatchEvent(new Event(SEEN_EVENT));
}

export default function NotificationBell() {
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    function poll() {
      adminApi
        .listEnquiries()
        .then((enquiries) => {
          if (cancelled) return;
          const seenAt = getSeenAt();
          setNewCount(enquiries.filter((e) => e.status === "new" && Date.parse(e.created_at) > seenAt).length);
        })
        .catch(() => {});
    }

    poll();
    const interval = setInterval(poll, POLL_MS);
    window.addEventListener(SEEN_EVENT, poll);
    window.addEventListener("storage", poll);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener(SEEN_EVENT, poll);
      window.removeEventListener("storage", poll);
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
