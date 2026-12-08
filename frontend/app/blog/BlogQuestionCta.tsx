"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n";

export default function BlogQuestionCta() {
  const { t } = useLanguage();
  return (
    <section className="bg-[var(--color-bg-alt)] py-24">
      <div className="container-page">
        <Reveal className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-accent)]/15 bg-[var(--color-surface)]/80 p-8 text-center backdrop-blur-sm sm:p-12">
          <h2 className="mx-auto max-w-xl text-3xl tracking-wide sm:text-4xl">{t("blog_question_heading")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--color-ink-soft)]">{t("blog_question_sub")}</p>
          <Link href="/contact" className="btn btn-primary mt-7 inline-flex">
            {t("ask_our_team")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
