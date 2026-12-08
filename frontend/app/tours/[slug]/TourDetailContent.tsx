"use client";

import Link from "next/link";
import { api, mediaUrl, Tour, GalleryImage } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import TourCard from "@/components/TourCard";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import PriceTag from "@/components/PriceTag";
import Reviews from "@/components/Reviews";
import TourHero from "@/components/TourHero";
import { useLanguage } from "@/lib/i18n";

export default function TourDetailContent({
  slug,
  initial,
  initialAllTours,
  gallery,
}: {
  slug: string;
  initial: Tour;
  initialAllTours: Tour[];
  gallery: GalleryImage[];
}) {
  const { t } = useLanguage();
  const tour = useLocalized(initial, (lang) => api.getTour(slug, lang));
  const allTours = useLocalized(initialAllTours, (lang) => api.getTours(undefined, lang));
  const related = allTours.filter((t) => t.slug !== tour.slug).slice(0, 3);

  const tourIndex = Math.max(0, allTours.findIndex((t) => t.slug === tour.slug));
  const dayImage = (dayIndex: number) =>
    gallery.length > 0 ? gallery[(tourIndex * 3 + dayIndex) % gallery.length] : null;

  return (
    <>
      <TourHero tour={tour} />

      <section className="py-24">
        <div className="container-page">
          <div className="mx-auto mb-16 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("itinerary_eyebrow")}</span>
            <h2 className="text-4xl">{t("itinerary_heading")}</h2>
            <p className="mt-3 text-[var(--color-ink-soft)]">{t("itinerary_sub")}</p>
          </div>

          <div className="space-y-16 sm:space-y-20">
            {tour.itinerary.map((day, i) => {
              const fallbackImg = dayImage(i);
              const imgSrc = day.image || (fallbackImg ? fallbackImg.image_path : "");
              const imgAlt = day.image ? day.title : fallbackImg?.alt || day.title;
              const reversed = i % 2 === 1;
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:gap-14 ${
                    reversed ? "lg:flex-row-reverse" : ""
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-lg lg:w-[46%]">
                    {imgSrc ? (
                      <LoadingImage
                        src={mediaUrl(imgSrc)}
                        alt={imgAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 46vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-[var(--color-bg-alt)]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-white/95 font-[var(--font-display)] text-lg font-bold text-[var(--color-primary-dark)] shadow-md">
                      {i + 1}
                    </span>
                  </div>

                  <div className="w-full lg:w-[54%]">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-accent-dark)]">
                      {day.label}
                    </span>
                    <h3 className="mt-2 font-[var(--font-display)] text-2xl sm:text-3xl">{day.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-[var(--color-ink-soft)]">{day.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page grid grid-cols-1 items-start gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16">
          <div>
            <span className="eyebrow">{t("included_eyebrow")}</span>
            <h2 className="text-4xl">{t("included_heading")}</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {(
                [
                  ["car", t("included_transport_title"), t("included_transport_desc")],
                  ["tent", t("included_accommodation_title"), `${tour.nights} ${t("included_accommodation_desc_suffix")}`],
                  ["utensils", t("included_meals_title"), t("included_meals_desc")],
                  ["ticket", t("included_parkfees_title"), t("included_parkfees_desc")],
                ] as const
              ).map(([icon, title, desc]) => (
                <div
                  key={title}
                  className="flex gap-4 rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-sm"
                >
                  <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                    <Icon name={icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="flex items-center gap-1.5 font-semibold">
                      {title}
                      <Icon name="check-circle" className="h-4 w-4 text-[var(--color-primary)]" />
                    </h4>
                    <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="sticky top-28 rounded-2xl bg-[var(--color-surface)] p-7 shadow-md">
            <div className="flex items-baseline gap-2">
              <b className="font-[var(--font-display)] text-3xl text-[var(--color-primary-dark)]">
                <PriceTag usdAmount={tour.price_usd} />
              </b>
              <span className="text-[var(--color-ink-soft)]">/ {t("per_person")}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{t("based_on_occupancy")}</p>
            <hr className="my-5 border-[var(--color-line)]" />
            {[
              [t("duration_label"), `${tour.days} ${t("days_suffix")}`],
              [t("group_size_label"), tour.group_size],
              [t("destination_label"), tour.destination_name],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 text-sm">
                <span>{label}</span>
                <span className="font-semibold">{value}</span>
              </div>
            ))}
            <Link href={`/contact?tour=${encodeURIComponent(tour.title)}`} className="btn btn-primary mt-5 w-full">
              {t("enquire_custom_quote")}
            </Link>
            <a href="tel:+254712261111" className="btn btn-outline mt-3 w-full">
              <Icon name="phone" className="h-4 w-4" /> {t("call_an_expert")}
            </a>
            <p className="mt-4 text-xs text-[var(--color-ink-soft)]">{t("no_payment_note")}</p>
          </aside>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <div className="mb-12 max-w-xl">
            <span className="eyebrow">{t("home_reviews_eyebrow")}</span>
            <h2 className="text-4xl">{t("travellers_on_safari_heading")}</h2>
          </div>
          <Reviews tourSlug={tour.slug} limit={3} />
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page">
          <div className="mb-12 max-w-xl">
            <span className="eyebrow">{t("similar_safaris_eyebrow")}</span>
            <h2 className="text-4xl">{t("similar_safaris_heading")}</h2>
          </div>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <TourCard key={t.slug} t={t} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
