"use client";

import Link from "next/link";
import { mediaUrl, MediaAsset } from "@/lib/api";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import { useLanguage } from "@/lib/i18n";

export default function OffersContent({ activeOffers }: { activeOffers: MediaAsset[] }) {
  const { t } = useLanguage();

  return (
    <section className="min-h-[90svh] bg-[var(--color-primary-dark)] px-5 pb-16 pt-28 text-white">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/connect"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 py-2 pl-3 pr-4 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Icon name="arrow-left" className="h-4 w-4" />
          {t("back_to_connect")}
        </Link>

        <h1 className="mt-8 text-center font-[var(--font-display)] text-3xl sm:text-4xl">{t("latest_offers")}</h1>
        <p className="mt-2 text-center text-white/75">{t("latest_offers_sub")}</p>

        <div className="mt-10">
          {activeOffers.length === 0 ? (
            <p className="text-center text-white/60">{t("no_offers")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {activeOffers.map((item) => (
                <div key={item.id} className="relative aspect-[16/9] overflow-hidden rounded-2xl shadow-md">
                  <LoadingImage
                    src={mediaUrl(item.image_path)}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover"
                  />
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
      </div>
    </section>
  );
}
