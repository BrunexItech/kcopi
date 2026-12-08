"use client";

import BackLink from "@/components/BackLink";
import { useLanguage } from "@/lib/i18n";

export default function GalleryBackLink() {
  const { t } = useLanguage();
  return (
    <div className="mb-10 flex">
      <BackLink href="/about" label={t("back_to_about")} />
    </div>
  );
}
