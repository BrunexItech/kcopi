"use client";

import { useRef, useState } from "react";
import { mediaUrl, MediaAsset, SiteSettings } from "@/lib/api";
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

  function handleShowOffers() {
    setOffersOpen(true);
    requestAnimationFrame(() => offersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <section className="flex min-h-[90svh] flex-col items-center bg-[var(--color-primary-dark)] px-5 pb-16 pt-28 text-white">
      <img src={mediaUrl("/static/img/logo-icon.png")} alt="Kcopi Global" className="h-16 w-auto" />
      <h1 className="mt-5 text-center font-[var(--font-display)] text-3xl sm:text-4xl">{t("connect_heading")}</h1>
      <p className="mt-2 max-w-md text-center text-white/75">{t("connect_sub")}</p>

      <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
    </section>
  );
}
