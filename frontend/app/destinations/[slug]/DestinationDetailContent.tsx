"use client";

import Link from "next/link";
import { api, mediaUrl, Destination, Tour } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import PageHero from "@/components/PageHero";
import LoadingImage from "@/components/LoadingImage";
import DestinationCard from "@/components/DestinationCard";
import TourCard from "@/components/TourCard";
import Icon from "@/components/Icon";
import BackLink from "@/components/BackLink";
import { useLanguage } from "@/lib/i18n";

export default function DestinationDetailContent({
  slug,
  initial,
  initialAllDestinations,
  initialAllTours,
}: {
  slug: string;
  initial: Destination;
  initialAllDestinations: Destination[];
  initialAllTours: Tour[];
}) {
  const { t } = useLanguage();
  const destination = useLocalized(initial, (lang) => api.getDestination(slug, lang));
  const allDestinations = useLocalized(initialAllDestinations, (lang) => api.getDestinations(lang));
  const allTours = useLocalized(initialAllTours, (lang) => api.getTours(undefined, lang));

  const related = allDestinations.filter((d) => d.slug !== destination.slug).slice(0, 3);
  const matchingTours =
    allTours.filter((t) => t.destination_name.includes(destination.name.split(" ")[0])).slice(0, 3).length > 0
      ? allTours.filter((t) => t.destination_name.includes(destination.name.split(" ")[0])).slice(0, 3)
      : allTours.slice(0, 3);

  return (
    <>
      <PageHero
        image={destination.hero_image}
        crumb={destination.name}
        title={destination.name}
        description={destination.tagline}
        parent={{ labelKey: "nav_destinations", href: "/destinations" }}
      />

      <div className="container-page">
        <div className="relative z-10 -mt-16 flex flex-wrap overflow-hidden rounded-2xl bg-[var(--color-surface)] shadow-sm sm:-mt-16">
          {[
            [t("stat_country"), destination.country],
            [t("stat_best_time"), destination.best_time],
            [t("stat_safaris_available"), `${destination.tour_count}+`],
            [t("stat_trip_length"), t("stat_trip_length_value")],
          ].map(([label, value], i, arr) => (
            <div
              key={label}
              className={`min-w-[150px] flex-1 p-6 ${i < arr.length - 1 ? "border-b border-r-0 sm:border-b-0 sm:border-r" : ""} border-[var(--color-line)]`}
            >
              <span className="mb-1.5 block text-xs uppercase tracking-wide text-[var(--color-ink-soft)]">{label}</span>
              <b className="font-[var(--font-display)] text-lg">{value}</b>
            </div>
          ))}
        </div>
        <div className="mt-6 flex">
          <BackLink href="/destinations" label={t("back_to_destinations")} />
        </div>
      </div>

      <section className="py-24">
        <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="eyebrow">{t("about_destination_eyebrow")}</span>
            <h2 className="text-4xl">
              {t("why_visit_prefix")}
              {destination.name}
            </h2>
            <p className="mt-4 text-[var(--color-ink-soft)]">{destination.blurb}</p>
            <ul className="mt-6 space-y-3.5">
              {destination.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-white">
                    <Icon name="check" className="h-3 w-3" />
                  </span>
                  <span className="text-[var(--color-ink-soft)]">{h}</span>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
              {t("enquire_about_prefix")}
              {destination.name}
            </Link>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-md">
            <LoadingImage src={mediaUrl(destination.split_image)} alt={`${destination.name} wildlife`} fill sizes="50vw" className="object-cover" />
            <div className="absolute bottom-4 right-4 rounded-2xl bg-[var(--color-accent)] px-6 py-5 text-white shadow-md sm:bottom-6 sm:right-6">
              <b className="block font-[var(--font-display)] text-3xl">{destination.tour_count}+</b>
              <span className="text-xs uppercase tracking-wide">{t("curated_itineraries")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page">
          <div className="mb-12 max-w-xl">
            <span className="eyebrow">{t("recommended_safaris_eyebrow")}</span>
            <h2 className="text-4xl">
              {t("tours_featuring_prefix")}
              {destination.name}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {matchingTours.map((tour) => (
              <TourCard key={tour.slug} t={tour} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <div className="mb-12 max-w-xl">
            <span className="eyebrow">{t("keep_exploring_eyebrow")}</span>
            <h2 className="text-4xl">{t("other_destinations_heading")}</h2>
          </div>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((d) => (
              <DestinationCard key={d.slug} d={d} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] px-6 py-16 text-center text-white sm:px-16">
            <LoadingImage src={mediaUrl(destination.cta_image)} alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" />
            <div className="relative">
              <h2 className="text-4xl text-white">
                {t("ready_experience_prefix")}
                {destination.name}?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-white/85">{t("destination_cta_sub")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/contact" className="btn btn-primary">
                  {t("start_planning")}
                </Link>
                <a href="tel:+254712261111" className="btn btn-light">
                  {t("call_an_expert")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
