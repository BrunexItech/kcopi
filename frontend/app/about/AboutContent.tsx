"use client";

import Link from "next/link";
import { mediaUrl, GalleryImage } from "@/lib/api";
import LoadingImage from "@/components/LoadingImage";
import Icon from "@/components/Icon";
import { useLanguage } from "@/lib/i18n";

const TIMELINE_KEYS = [
  ["2008", "timeline_1_title", "timeline_1_desc"],
  ["2012", "timeline_2_title", "timeline_2_desc"],
  ["2016", "timeline_3_title", "timeline_3_desc"],
  ["2020", "timeline_4_title", "timeline_4_desc"],
  ["2026", "timeline_5_title", "timeline_5_desc"],
] as const;

const VALUE_KEYS = [
  ["price-tag", "value_1_title", "value_1_desc"],
  ["globe", "value_2_title", "value_2_desc"],
  ["users", "value_3_title", "value_3_desc"],
  ["star", "value_4_title", "value_4_desc"],
  ["chat", "value_5_title", "value_5_desc"],
] as const;

const FOUNDER_PARAGRAPH_KEYS = ["founder_p1", "founder_p2", "founder_p3", "founder_p4", "founder_p5", "founder_p6"] as const;

export default function AboutContent({ galleryPreview }: { galleryPreview: GalleryImage[] }) {
  const { t } = useLanguage();

  return (
    <>
      <section className="py-24">
        <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="eyebrow">{t("about_story_eyebrow")}</span>
            <h2 className="text-4xl">{t("about_story_heading")}</h2>
            <p className="story-paragraph mt-4 text-[var(--color-ink-soft)]">{t("about_story_p1")}</p>
            <p className="story-paragraph mt-4 text-[var(--color-ink-soft)]">{t("about_story_p2")}</p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-md">
            <LoadingImage src={mediaUrl("/static/img/about-story-guide.jpg")} alt="Safari guide in the field" fill sizes="50vw" className="object-cover" />
            <div className="absolute bottom-4 right-4 rounded-2xl bg-[var(--color-accent)] px-6 py-5 text-white shadow-md sm:bottom-6 sm:right-6">
              <b className="block font-[var(--font-display)] text-3xl">2008</b>
              <span className="text-xs uppercase tracking-wide">{t("about_founded_badge")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[var(--color-bg-alt)] py-24">
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: "radial-gradient(circle at 30% 50%, var(--color-line) 1px, transparent 1px)", backgroundSize: "60px 60px" }}
        />
        <div className="container-page relative">
          <div className="mx-auto mb-16 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("about_timeline_eyebrow")}</span>
            <h2 className="text-4xl">{t("about_timeline_heading")}</h2>
          </div>
          <div className="relative mx-auto max-w-3xl">
            <div className="absolute left-1/2 h-full w-0.5 -translate-x-1/2 bg-gradient-to-b from-[var(--color-line)] via-[var(--color-accent)]/40 to-[var(--color-line)]" />
            {TIMELINE_KEYS.map(([year, titleKey, descKey], index) => (
              <div key={year} className={`relative mb-10 flex items-start last:mb-0 ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                <span className="absolute left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-4 border-[var(--color-bg-alt)] bg-[var(--color-accent)] shadow" />
                <div className={`w-[calc(50%-24px)] ${index % 2 === 0 ? "pr-6 text-right" : "pl-6 text-left"}`}>
                  <div className="rounded-xl bg-[var(--color-surface)] p-5 shadow-sm">
                    <span className="block font-[var(--font-display)] text-xl text-[var(--color-accent-dark)]">{year}</span>
                    <h3 className="font-[var(--font-display)] text-lg tracking-wide">{t(titleKey)}</h3>
                    <p className="mt-2 text-sm text-[var(--color-ink-soft)]">{t(descKey)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container-page">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("about_values_eyebrow")}</span>
            <h2 className="text-4xl">{t("about_values_heading")}</h2>
          </div>
          <div className="grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-5">
            {VALUE_KEYS.map(([icon, titleKey, descKey]) => (
              <div key={titleKey} className="flex flex-col items-start gap-3">
                <span className="grid h-[52px] w-[52px] place-items-center rounded-lg bg-[var(--color-bg)] text-[var(--color-accent)]">
                  <Icon name={icon} className="h-6 w-6" />
                </span>
                <h4 className="font-semibold">{t(titleKey)}</h4>
                <p className="text-sm text-[var(--color-ink-soft)]">{t(descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {galleryPreview.length > 0 && (
        <section className="bg-[var(--color-bg-alt)] py-24">
          <div className="container-page">
            <div className="mx-auto mb-12 max-w-xl text-center">
              <span className="eyebrow mx-auto">{t("about_gallery_eyebrow")}</span>
              <h2 className="text-4xl">{t("about_gallery_heading")}</h2>
              <p className="mt-3 text-[var(--color-ink-soft)]">{t("about_gallery_sub")}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {galleryPreview.map((img, i) => (
                <div
                  key={img.id}
                  className={`relative overflow-hidden rounded-2xl shadow-sm ${
                    i === 0 ? "col-span-2 row-span-2 aspect-square sm:aspect-auto" : "aspect-square"
                  }`}
                >
                  <LoadingImage
                    src={mediaUrl(img.image_path)}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 hover:scale-110"
                  />
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link href="/gallery" className="btn btn-outline">
                {t("view_full_gallery")} <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-24">
        <div className="container-page">
          <div className="mx-auto mb-14 max-w-xl text-center">
            <span className="eyebrow mx-auto">{t("about_founder_eyebrow")}</span>
            <h2 className="text-4xl">{t("about_founder_heading")}</h2>
            <p className="mt-3 text-[var(--color-ink-soft)]">{t("about_founder_sub")}</p>
          </div>
          <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-line)] bg-[var(--color-bg-alt)] p-7 shadow-sm sm:p-9">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 flex-shrink-0 place-items-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] font-[var(--font-display)] text-xl font-semibold text-white shadow-md">
                S
              </div>
              <div>
                <h3 className="font-[var(--font-display)] text-xl tracking-wide">Stephanie Naserian</h3>
                <p className="text-xs text-[var(--color-ink-soft)]">{t("founder_title")}</p>
              </div>
            </div>
            <div className="relative mt-6">
              <span className="absolute -left-1 -top-3 font-[var(--font-display)] text-5xl text-[var(--color-accent)]/10">&ldquo;</span>
              <div className="relative space-y-3 pl-5">
                {FOUNDER_PARAGRAPH_KEYS.map((key) => (
                  <p key={key} className="text-lg leading-relaxed" style={{ fontFamily: "var(--font-handwritten)" }}>
                    {t(key)}
                  </p>
                ))}
              </div>
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-[var(--color-line)] pt-5">
              <p className="text-2xl text-[var(--color-accent-dark)]" style={{ fontFamily: "var(--font-signature)" }}>
                Stephanie
              </p>
              <span className="text-[10px] uppercase tracking-widest text-[var(--color-ink-soft)]">Kcopi Global</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-bg-alt)] py-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-primary-dark)] px-6 py-16 text-center text-white sm:px-16">
            <LoadingImage src={mediaUrl("/static/img/about-cta.jpg")} alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/55" />
            <div className="relative">
              <h2 className="text-4xl text-white">{t("about_cta_heading")}</h2>
              <p className="mt-4 text-white/85">{t("about_cta_sub")}</p>
              <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
                {t("contact_our_team")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
