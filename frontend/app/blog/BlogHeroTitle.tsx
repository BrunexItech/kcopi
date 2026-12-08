"use client";

import { useLanguage } from "@/lib/i18n";

export default function BlogHeroTitle() {
  const { t } = useLanguage();
  return (
    <>
      {t("blog_hero_title_pre")}
      <span className="font-[var(--font-script)] text-[var(--color-gold)]">{t("blog_hero_title_accent")}</span>
    </>
  );
}
