"use client";

import Link from "next/link";
import { Tour } from "@/lib/api";
import TourFilter from "./TourFilter";
import { useLanguage } from "@/lib/i18n";

export default function ToursSections({ tours }: { tours: Tour[] }) {
  const { t } = useLanguage();
  return (
    <>
      <section className="relative bg-white py-16 sm:py-20 md:py-24">
        <div className="absolute inset-x-0 top-0">
          <div className="container-page">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-accent)]/30 to-transparent" />
          </div>
        </div>
        <div className="container-page">
          <div className="mb-12 text-center sm:mb-16">
            <span className="inline-block rounded-full bg-[var(--color-accent)]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--color-accent-dark)] sm:px-6 sm:text-sm">
              {t("choose_safari_badge")}
            </span>
            <h2 className="mt-4 font-[var(--font-display)] text-3xl font-light tracking-wide text-[var(--color-ink)] sm:text-4xl md:text-5xl lg:text-6xl">
              {t("tours_exclusive_pre")}
              <span className="font-[var(--font-script)] text-[var(--color-accent)]">{t("tours_exclusive_accent")}</span>
              {t("tours_exclusive_post")}
            </h2>
            <div className="mt-4 flex justify-center">
              <div className="h-0.5 w-16 bg-[var(--color-gold)]" />
            </div>
            <p className="mx-auto mt-4 max-w-2xl text-sm font-light text-[var(--color-ink-soft)] sm:text-base md:text-lg">
              {t("tours_section2_sub")}
            </p>
          </div>
          <TourFilter tours={tours} />
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-accent)]/15 bg-[var(--color-surface)]/80 p-8 text-center backdrop-blur-sm sm:p-12">
            <h2 className="mx-auto max-w-xl text-3xl tracking-wide sm:text-4xl">{t("tours_not_sure_heading")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--color-ink-soft)]">{t("tours_not_sure_sub")}</p>
            <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
              {t("request_custom_itinerary")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
