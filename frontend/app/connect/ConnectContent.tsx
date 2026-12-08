"use client";

import { useRef, useState } from "react";
import { api, mediaUrl, MediaAsset, SiteSettings } from "@/lib/api";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import { useLanguage } from "@/lib/i18n";

export default function ConnectContent({
  settings,
  activeOffers,
}: {
  settings: SiteSettings;
  activeOffers: MediaAsset[];
}) {
  const { t } = useLanguage();
  const [offersOpen, setOffersOpen] = useState(false);
  const offersRef = useRef<HTMLDivElement>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);

  function handleShowOffers() {
    setOffersOpen(true);
    requestAnimationFrame(() => offersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <section className="flex min-h-[90svh] flex-col items-center bg-[var(--color-primary-dark)] px-5 pb-16 pt-28 text-white">
      <img src={mediaUrl("/static/img/logo-icon.png")} alt="Kcopi Global" className="h-16 w-auto" />
      <h1 className="mt-5 text-center font-[var(--font-display)] text-3xl sm:text-4xl">{t("connect_heading")}</h1>
      <p className="mt-2 max-w-md text-center text-white/75">{t("connect_sub")}</p>

      <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
        {settings.google_review_url ? (
          <a
            href={settings.google_review_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-8 text-center transition-colors hover:bg-white/15"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-gold)] text-[var(--color-primary-dark)]">
              <Icon name="star-filled" className="h-7 w-7" />
            </span>
            <span className="text-lg font-semibold">{t("leave_review")}</span>
            <span className="text-sm text-white/65">{t("leave_review_sub")}</span>
          </a>
        ) : (
          <a
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-8 text-center transition-colors hover:bg-white/15"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-gold)] text-[var(--color-primary-dark)]">
              <Icon name="whatsapp" className="h-7 w-7" />
            </span>
            <span className="text-lg font-semibold">{t("tell_us_trip")}</span>
            <span className="text-sm text-white/65">{t("tell_us_trip_sub")}</span>
          </a>
        )}

        <button
          onClick={handleShowOffers}
          className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-8 text-center transition-colors hover:bg-white/15"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[var(--color-accent)] text-white">
            <Icon name="price-tag" className="h-7 w-7" />
          </span>
          <span className="text-lg font-semibold">{t("latest_offers")}</span>
          <span className="text-sm text-white/65">{t("latest_offers_sub")}</span>
        </button>

        <a
          href="/contact"
          className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-8 text-center transition-colors hover:bg-white/15"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-[var(--color-primary-dark)]">
            <Icon name="compass" className="h-7 w-7" />
          </span>
          <span className="text-lg font-semibold">{t("customize_trip")}</span>
          <span className="text-sm text-white/65">{t("customize_trip_sub")}</span>
        </a>

        <button
          onClick={() => setBudgetOpen(true)}
          className="flex flex-col items-center gap-3 rounded-2xl bg-white/10 p-8 text-center transition-colors hover:bg-white/15"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white">
            <Icon name="wallet" className="h-7 w-7" />
          </span>
          <span className="text-lg font-semibold">{t("share_budget")}</span>
          <span className="text-sm text-white/65">{t("share_budget_sub")}</span>
        </button>
      </div>

      {offersOpen && (
        <div ref={offersRef} className="mt-16 w-full max-w-5xl scroll-mt-24">
          {activeOffers.length === 0 ? (
            <p className="text-center text-white/60">{t("no_offers")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {activeOffers.map((item) => (
                <div key={item.id} className="relative aspect-[16/9] overflow-hidden rounded-2xl shadow-md">
                  <LoadingImage src={mediaUrl(item.image_path)} alt={item.title} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
                  {item.title && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span className="absolute bottom-4 left-5 right-5 font-[var(--font-display)] text-xl text-white">
                        {item.title}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <a href="/" className="btn btn-light mt-14">
        {t("visit_full_site")}
      </a>

      {budgetOpen && <BudgetModal onClose={() => setBudgetOpen(false)} />}
    </section>
  );
}

function BudgetModal({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !budget.trim()) return;
    setSubmitting(true);
    setError(false);
    const isEmail = contact.includes("@");
    try {
      await api.createEnquiry({
        name: name.trim(),
        email: isEmail ? contact.trim() : "no-email-provided@kcopi.com",
        phone: isEmail ? "" : contact.trim(),
        budget: budget.trim(),
        message: notes.trim() || "Submitted via the QR budget form.",
      });
      setSuccess(true);
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-5" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-7 text-left text-[var(--color-ink)] shadow-2xl"
      >
        {success ? (
          <div className="text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
              <Icon name="check-circle" className="h-7 w-7" />
            </span>
            <h2 className="text-xl font-semibold">{t("budget_form_success_heading")}</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{t("budget_form_success_sub")}</p>
            <button onClick={onClose} className="btn btn-primary mt-6 w-full">
              {t("budget_form_close")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{t("budget_form_heading")}</h2>
                <p className="mt-1.5 text-sm text-[var(--color-ink-soft)]">{t("budget_form_sub")}</p>
              </div>
              <button onClick={onClose} className="text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]" aria-label={t("budget_form_close")}>
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("budget_form_name")}
                required
                className="w-full rounded-lg border border-[var(--color-line)] px-3.5 py-2.5 text-sm"
              />
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={t("budget_form_contact")}
                required
                className="w-full rounded-lg border border-[var(--color-line)] px-3.5 py-2.5 text-sm"
              />
              <input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder={t("budget_form_amount")}
                required
                className="w-full rounded-lg border border-[var(--color-line)] px-3.5 py-2.5 text-sm"
              />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("budget_form_notes")}
                rows={2}
                className="w-full resize-none rounded-lg border border-[var(--color-line)] px-3.5 py-2.5 text-sm"
              />
              {error && <p className="text-sm text-red-600">{t("budget_form_error")}</p>}
              <button type="submit" disabled={submitting} className="btn btn-primary w-full disabled:opacity-60">
                {submitting ? t("budget_form_sending") : t("budget_form_submit")}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
