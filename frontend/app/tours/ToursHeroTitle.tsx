"use client";

import { useLanguage } from "@/lib/i18n";

export default function ToursHeroTitle() {
  const { t } = useLanguage();
  return (
    <>
      {t("tours_hero_title_pre")}
      <span className="font-[var(--font-script)] text-[var(--color-gold)]">{t("tours_hero_title_accent")}</span>
    </>
  );
}
