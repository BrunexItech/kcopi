"use client";

import { mediaUrl } from "@/lib/api";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import { useLanguage } from "@/lib/i18n";

export default function FaqCta() {
  const { t } = useLanguage();
  return (
    <section className="bg-[var(--color-bg-alt)] py-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] px-6 py-16 text-center text-white sm:px-16">
          <LoadingImage src={mediaUrl("/static/img/faq-cta.jpg")} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/55" />
          <div className="relative">
            <h2 className="text-4xl text-white">{t("faq_cta_heading")}</h2>
            <p className="mt-4 text-white/85">{t("faq_cta_sub")}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <a href="/contact" className="btn btn-primary">
                {t("ask_us_directly")}
              </a>
              <a href="tel:+254712261111" className="btn btn-light">
                <Icon name="phone" className="h-4 w-4" /> {t("call_an_expert")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
