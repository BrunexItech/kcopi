"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingOverlay from "@/components/LoadingOverlay";
import Icon from "@/components/Icon";
import StatusBanner, { Status, extractDetail } from "@/components/StatusBanner";
import { useConfirm } from "@/components/ConfirmDialog";
import { adminApi } from "@/lib/api";

type Subscriber = { id: number; email: string; created_at: string };

export default function AdminNewsletterPage() {
  const confirm = useConfirm();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [subscribersOpen, setSubscribersOpen] = useState(false);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<Status>(null);

  function load() {
    setLoading(true);
    adminApi
      .listNewsletterSubscribers()
      .then(setSubscribers)
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleDelete(id: number) {
    const ok = await confirm({
      title: "Remove this subscriber?",
      message: "They will stop receiving newsletters and will need to sign up again to rejoin the list.",
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    setDeletingId(id);
    try {
      await adminApi.deleteNewsletterSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      toast.success("Subscriber removed.");
    } catch {
      toast.error("Failed to remove subscriber. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSend() {
    if (!subject.trim() || !message.trim()) {
      setSendStatus({ type: "error", text: "Please fill in both a subject and a message." });
      return;
    }
    if (subscribers.length === 0) {
      setSendStatus({ type: "error", text: "There are no subscribers to send to yet." });
      return;
    }
    const ok = await confirm({
      title: "Send this newsletter?",
      message: `This will email ${subscribers.length} subscriber${subscribers.length === 1 ? "" : "s"} right away. Double-check the subject and message before sending.`,
      confirmLabel: "Send newsletter",
    });
    if (!ok) return;

    setSending(true);
    setSendStatus(null);
    try {
      const res = await adminApi.sendNewsletter(subject.trim(), message.trim());
      setSendStatus({ type: "success", text: `Newsletter queued for ${res.recipients} subscriber(s).` });
      setSubject("");
      setMessage("");
    } catch (err) {
      setSendStatus({ type: "error", text: extractDetail(err, "Failed to send newsletter. Please try again.") });
    } finally {
      setSending(false);
      setTimeout(() => setSendStatus(null), 5000);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl">Newsletter</h1>
        {!loading && (
          <span className="text-sm text-[var(--color-ink-soft)]">
            {subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3 rounded-2xl bg-[var(--color-surface)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Compose newsletter</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            This sends an email to every subscriber on the list, from info@kcopi.com.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. New Year safari offers are here"
                className="w-full rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                placeholder="Write your newsletter message here..."
                className="w-full resize-y rounded-xl border border-[var(--color-line)] bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-accent)]"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              <Icon name="mail" className="h-4 w-4" />
              {sending ? "Sending..." : "Send newsletter"}
            </button>
          </div>

          <StatusBanner status={sendStatus} />
        </section>

        <section className="lg:col-span-2 overflow-hidden rounded-2xl bg-[var(--color-surface)] shadow-sm">
          <button
            onClick={() => setSubscribersOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-4 border-b border-[var(--color-line)] p-5 text-left"
          >
            <h2 className="text-lg font-semibold">
              Subscribers{!loading && ` (${subscribers.length})`}
            </h2>
            <Icon
              name="chevron-down"
              className={`h-5 w-5 flex-shrink-0 text-[var(--color-ink-soft)] transition-transform ${subscribersOpen ? "rotate-180" : ""}`}
            />
          </button>

          {!subscribersOpen ? null : loading ? (
            <LoadingOverlay />
          ) : subscribers.length === 0 ? (
            <p className="p-5 text-sm text-[var(--color-ink-soft)]">No subscribers yet.</p>
          ) : (
            <div className="max-h-[32rem] overflow-y-auto">
              {subscribers.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-4 border-b border-[var(--color-line)] px-5 py-3.5 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.email}</p>
                    <p className="text-xs text-[var(--color-ink-soft)]">
                      Joined {new Date(s.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(s.id)}
                    disabled={deletingId === s.id}
                    className="flex-shrink-0 rounded-lg p-2 text-[var(--color-ink-soft)] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    title="Remove subscriber"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
