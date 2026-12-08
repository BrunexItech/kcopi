"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/api";
import LoadingImage from "@/components/LoadingImage";
import { useLanguage } from "@/lib/i18n";

export default function GalleryCta() {
  const { t } = useLanguage();
  return (
    <section className="bg-[var(--color-bg-alt)] py-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] px-6 py-16 text-center text-white sm:px-16">
          <LoadingImage src={mediaUrl("/static/img/gallery-cta.jpg")} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/55" />
          <div className="relative">
            <h2 className="text-4xl text-white">{t("gallery_cta_heading")}</h2>
            <p className="mt-4 text-white/85">{t("gallery_cta_sub")}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link href="/tours" className="btn btn-primary">
                {t("browse_safaris")}
              </Link>
              <Link href="/contact" className="btn btn-light">
                {t("plan_my_trip")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
