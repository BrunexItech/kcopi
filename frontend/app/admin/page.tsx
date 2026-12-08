"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LoadingOverlay from "@/components/LoadingOverlay";
import { adminApi } from "@/lib/api";
import { BarChart, LineChart, StatusBreakdown } from "@/components/charts";

type Stats = Awaited<ReturnType<typeof adminApi.getDashboardStats>>;

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    adminApi.getDashboardStats().then(setStats).catch(() => {});
  }, []);

  const cards = [
    { label: "Destinations", value: stats?.totals.destinations, href: "/admin/destinations" },
    { label: "Tours", value: stats?.totals.tours, href: "/admin/tours" },
    { label: "Gallery Images", value: stats?.totals.gallery, href: "/admin/gallery" },
    { label: "Enquiries", value: stats?.totals.enquiries, href: "/admin/enquiries" },
    { label: "Subscribers", value: stats?.totals.subscribers, href: "/admin/newsletter" },
  ];

  return (
    <>
      <h1 className="mb-6 text-3xl">Dashboard</h1>

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm hover:shadow-md">
            <span className="block text-sm text-[var(--color-ink-soft)]">{c.label}</span>
            <b className="font-[var(--font-display)] text-3xl">{c.value ?? "…"}</b>
          </Link>
        ))}
      </div>

      {!stats ? (
        <div className="mt-8">
          <LoadingOverlay />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Enquiries, last 14 days</h2>
            <p className="mb-2 text-sm text-[var(--color-ink-soft)]">New enquiries submitted each day.</p>
            <LineChart data={stats.enquiries_by_day} color="#257de0" />
          </section>

          <section className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Newsletter growth, last 14 days</h2>
            <p className="mb-2 text-sm text-[var(--color-ink-soft)]">New subscribers signed up each day.</p>
            <LineChart data={stats.subscribers_by_day} color="#00b894" />
          </section>

          <section className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Top enquired destinations</h2>
            <p className="mb-4 text-sm text-[var(--color-ink-soft)]">Which destinations guests ask about most.</p>
            <BarChart data={stats.enquiries_by_destination} color="#257de0" />
          </section>

          <section className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Enquiry status</h2>
            <p className="mb-4 text-sm text-[var(--color-ink-soft)]">Where enquiries stand right now.</p>
            <StatusBreakdown data={stats.enquiries_by_status} />
          </section>
        </div>
      )}

      <p className="mt-8 text-sm text-[var(--color-ink-soft)]">
        Manage destinations, tours, gallery photos, and incoming enquiries from the navigation above. Changes made
        here are reflected on the public site immediately.
      </p>
    </>
  );
}
