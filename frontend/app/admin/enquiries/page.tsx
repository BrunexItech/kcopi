"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useConfirm } from "@/components/ConfirmDialog";
import { markEnquiriesSeen } from "@/components/NotificationBell";
import { adminApi, Enquiry } from "@/lib/api";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-[var(--color-accent)] text-white",
  contacted: "bg-[var(--color-gold)] text-[var(--color-primary-dark)]",
  closed: "bg-[var(--color-ink-soft)] text-white",
};

const SOURCE_LABELS: Record<string, string> = {
  contact_page: "Contact Page",
  tour_enquiry: "Tour Page",
  qr_budget: "QR Code · Budget",
};

const SOURCE_COLORS: Record<string, string> = {
  contact_page: "bg-[var(--color-bg-alt)] text-[var(--color-ink-soft)]",
  tour_enquiry: "bg-[var(--color-primary)]/10 text-[var(--color-primary-dark)]",
  qr_budget: "bg-emerald-50 text-emerald-700",
};

function sourceLabel(source?: string) {
  return SOURCE_LABELS[source || "contact_page"] || SOURCE_LABELS.contact_page;
}

function sourceColor(source?: string) {
  return SOURCE_COLORS[source || "contact_page"] || SOURCE_COLORS.contact_page;
}

export default function AdminEnquiriesPage() {
  const confirm = useConfirm();
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    adminApi
      .listEnquiries()
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    markEnquiriesSeen();
  }, []);

  async function updateStatus(id: number, status: string) {
    try {
      await adminApi.updateEnquiryStatus(id, status);
      toast.success(`Marked as ${status}.`);
      load();
    } catch {
      toast.error("Couldn't update status. Please try again.");
    }
  }

  async function handleDelete(id: number) {
    const ok = await confirm({
      title: "Delete this enquiry?",
      message: "This will permanently remove the enquiry and its details. This action cannot be undone.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminApi.deleteEnquiry(id);
      toast.success("Enquiry deleted.");
      load();
    } catch {
      toast.error("Couldn't delete the enquiry. Please try again.");
    }
  }

  return (
    <>
      <h1 className="mb-6 text-3xl">Enquiries</h1>

      {loading ? (
        <LoadingOverlay />
      ) : items.length === 0 ? (
        <p className="text-[var(--color-ink-soft)]">No enquiries yet.</p>
      ) : (
        <div className="space-y-4">
          {items.map((e) => (
            <div key={e.id} className="rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{e.name}</h3>
                  <p className="text-sm text-[var(--color-ink-soft)]">
                    {e.email || "—"} {e.phone && `· ${e.phone}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${sourceColor(e.source)}`}>
                    {sourceLabel(e.source)}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[e.status] || ""}`}>
                    {e.status}
                  </span>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
                <div>
                  <dt className="text-xs uppercase text-[var(--color-ink-soft)]">Destination</dt>
                  <dd>{e.destination || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-[var(--color-ink-soft)]">Dates</dt>
                  <dd>{e.dates || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-[var(--color-ink-soft)]">Guests</dt>
                  <dd>{e.guests ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-[var(--color-ink-soft)]">Budget</dt>
                  <dd>{e.budget || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase text-[var(--color-ink-soft)]">Received</dt>
                  <dd>{new Date(e.created_at).toLocaleDateString()}</dd>
                </div>
              </dl>
              {e.message && (
                <p className="mt-3 text-sm text-[var(--color-ink-soft)]">
                  <span className="font-semibold text-[var(--color-ink)]">What they want: </span>
                  {e.message}
                </p>
              )}
              <div className="mt-4 flex gap-2">
                {["new", "contacted", "closed"].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(e.id, s)}
                    disabled={e.status === s}
                    className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs font-semibold capitalize disabled:opacity-40"
                  >
                    Mark {s}
                  </button>
                ))}
                <button
                  onClick={() => handleDelete(e.id)}
                  className="ml-auto rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
