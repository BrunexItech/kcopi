"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import LoadingImage from "@/components/LoadingImage";
import { mediaUrl } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

type DictKey = Parameters<ReturnType<typeof useLanguage>["t"]>[0];

export default function PageHero({
  image,
  crumb,
  title,
  description,
  crumbKey,
  titleKey,
  descriptionKey,
  compact = false,
  parent,
}: {
  image: string;
  crumb?: string;
  title?: ReactNode;
  description?: string;
  /** For static-copy pages: translated via the dictionary instead of passed literally. */
  crumbKey?: DictKey;
  titleKey?: DictKey;
  descriptionKey?: DictKey;
  compact?: boolean;
  parent?: { label: string; href: string } | { labelKey: DictKey; href: string };
}) {
  const { t } = useLanguage();
  const resolvedCrumb = crumbKey ? t(crumbKey) : crumb;
  const resolvedTitle = titleKey ? t(titleKey) : title;
  const resolvedDescription = descriptionKey ? t(descriptionKey) : description;
  const resolvedParent = parent ? { href: parent.href, label: "labelKey" in parent ? t(parent.labelKey) : parent.label } : null;
  return (
    <section
      className={`relative overflow-hidden bg-[var(--color-primary-dark)] text-white ${compact ? "py-20 sm:py-28" : "py-28 sm:py-40"}`}
    >
      <LoadingImage src={mediaUrl(image)} alt="" fill sizes="100vw" priority className="object-cover" />
      <div className="absolute inset-0 bg-black/55" />
      <div className="container-page relative">
        <div className="mb-4 flex items-center gap-2 text-sm text-white/80">
          <Link href="/" className="hover:text-white">
            {t("breadcrumb_home")}
          </Link>
          <span>/</span>
          {resolvedParent && (
            <>
              <Link href={resolvedParent.href} className="hover:text-white">
                {resolvedParent.label}
              </Link>
              <span>/</span>
            </>
          )}
          <span>{resolvedCrumb}</span>
        </div>
        <h1 className="max-w-2xl text-4xl text-white sm:text-5xl lg:text-6xl">{resolvedTitle}</h1>
        {resolvedDescription && <p className="mt-4 max-w-xl text-white/85">{resolvedDescription}</p>}
      </div>
    </section>
  );
}
