"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

export default function DestinationsCta() {
  const { t } = useLanguage();
  return (
    <section className="py-24">
      <div className="container-page text-center">
        <span className="eyebrow mx-auto">{t("not_sure_destination_eyebrow")}</span>
        <h2 className="mx-auto max-w-xl text-4xl">{t("match_destination_heading")}</h2>
        <p className="mx-auto mt-3 max-w-xl text-[var(--color-ink-soft)]">{t("match_destination_sub")}</p>
        <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
          {t("personal_rec_cta")}
        </Link>
      </div>
    </section>
  );
}
