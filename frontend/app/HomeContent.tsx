"use client";

import Link from "next/link";
import { mediaUrl, Destination, MediaAsset, Tour } from "@/lib/api";
import { HomeDestinationCards, HomeTourCards } from "./HomeCards";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import Reviews from "@/components/Reviews";
import PromotionsStrip from "@/components/PromotionsStrip";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n";

const TRUST_KEYS = ["home_trust_1", "home_trust_2", "home_trust_3", "home_trust_4"] as const;

const FEATURE_KEYS = [
  ["compass", "home_feature_1_title", "home_feature_1_desc"],
  ["shield", "home_feature_2_title", "home_feature_2_desc"],
  ["chat", "home_feature_3_title", "home_feature_3_desc"],
  ["pencil", "home_feature_4_title", "home_feature_4_desc"],
] as const;

export default function HomeContent({
  destinations,
  tours,
  activePromotions,
}: {
  destinations: Destination[];
  tours: Tour[];
  activePromotions: MediaAsset[];
}) {
  const { t } = useLanguage();

  return (
    <>
      <PromotionsStrip items={activePromotions} />

      <div className="bg-[var(--color-primary-dark)] py-5 text-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-7">
          {TRUST_KEYS.map((key, i) => (
            <Reveal key={key} delay={i * 0.08} y={10} className="flex items-center gap-2.5 text-sm font-semibold text-white/90">
              <span className="h-2 w-2 rounded-full bg-[var(--color-gold)]" />
              {t(key)}
            </Reveal>
          ))}
        </div>
      </div>

      <section className="py-24">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("home_destinations_eyebrow")}</span>
            <h2 className="text-4xl">{t("home_destinations_heading")}</h2>
            <p className="mt-3 text-[var(--color-ink-soft)]">{t("home_destinations_sub")}</p>
          </div>
          <HomeDestinationCards initial={destinations} />
          <div className="mt-10 text-center">
            <Link href="/destinations" className="btn btn-outline">
              {t("view_all_destinations")}
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-10 sm:py-20">
        <div className="container-page grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <Reveal y={28} className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-md sm:aspect-[16/11] lg:aspect-[4/5]">
            <LoadingImage src={mediaUrl("/static/img/home-guide-jeep-2.jpg")} alt="Safari guide with guests" fill sizes="50vw" className="object-cover" />
            <div className="absolute bottom-4 right-4 rounded-2xl bg-[var(--color-accent)] px-6 py-5 text-white shadow-md sm:bottom-6 sm:right-6">
              <b className="block font-[var(--font-display)] text-3xl">18 yrs</b>
              <span className="text-xs uppercase tracking-wide">{t("home_years_badge")}</span>
            </div>
          </Reveal>
          <Reveal delay={0.1} y={28}>
            <span className="eyebrow">{t("home_difference_eyebrow")}</span>
            <h2 className="text-4xl">{t("home_difference_heading")}</h2>
            <p className="mt-4 text-[var(--color-ink-soft)]">{t("home_difference_sub")}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-6">
              {FEATURE_KEYS.map(([icon, titleKey, descKey]) => (
                <div key={titleKey} className="flex gap-3 sm:gap-4">
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-[var(--color-bg)] text-[var(--color-accent)] sm:h-[52px] sm:w-[52px]">
                    <Icon name={icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold sm:text-base">{t(titleKey)}</h4>
                    <p className="mt-1 text-xs text-[var(--color-ink-soft)] sm:text-sm">{t(descKey)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("home_packages_eyebrow")}</span>
            <h2 className="text-4xl">{t("home_packages_heading")}</h2>
            <p className="mt-3 text-[var(--color-ink-soft)]">{t("home_packages_sub")}</p>
          </div>
          <HomeTourCards initial={tours} />
          <div className="mt-10 text-center">
            <Link href="/tours" className="btn btn-outline">
              {t("view_all_tours")}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <Reveal className="mx-auto mb-12 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("home_reviews_eyebrow")}</span>
            <h2 className="text-4xl">
              {t("home_reviews_heading_pre")}
              <span className="font-[var(--font-script)] text-[var(--color-accent)]">{t("home_reviews_heading_accent")}</span>
              {t("home_reviews_heading_post")}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Reviews limit={6} showSummary />
          </Reveal>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] px-6 py-16 text-center text-white sm:px-16 sm:py-24">
            <LoadingImage src={mediaUrl("/static/img/home-cta-sunset.jpg")} alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-4xl text-white sm:text-5xl">{t("home_cta_heading")}</h2>
              <p className="mx-auto mt-4 max-w-xl text-white/85">{t("home_cta_sub")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/contact" className="btn btn-primary">
                  {t("home_cta_primary")}
                </Link>
                <a href="tel:+254712261111" className="btn btn-light">
                  <Icon name="phone" className="h-4 w-4" /> {t("home_cta_secondary")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
