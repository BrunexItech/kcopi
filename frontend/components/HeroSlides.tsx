"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";

const SLIDE_KEYS = [
  { titleKey: "hero1_title", subtitleKey: "hero1_subtitle", descKey: "hero1_desc", ctaKey: "hero1_cta", ctaLink: "/tours" },
  { titleKey: "hero2_title", subtitleKey: "hero2_subtitle", descKey: "hero2_desc", ctaKey: "hero2_cta", ctaLink: "/destinations" },
  { titleKey: "hero3_title", subtitleKey: "hero3_subtitle", descKey: "hero3_desc", ctaKey: "hero3_cta", ctaLink: "/contact" },
  { titleKey: "hero4_title", subtitleKey: "hero4_subtitle", descKey: "hero4_desc", ctaKey: "hero4_cta", ctaLink: "/tours" },
] as const;

const ROTATE_MS = 8000;

export default function HeroSlides() {
  const { t } = useLanguage();
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDE_KEYS.length);
    }, ROTATE_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const goToSlide = (index: number) => {
    setCurrent(index);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDE_KEYS.length);
    }, ROTATE_MS);
  };

  return (
    <div className="container-page relative flex w-full flex-col items-center text-center">
      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--color-gold)] sm:text-sm">
        {t("hero_eyebrow")}
      </span>

      <div className="relative mt-5 min-h-[230px] w-full max-w-3xl sm:min-h-[260px] lg:min-h-[280px]">
        {SLIDE_KEYS.map((s, index) => (
          <div
            key={s.titleKey}
            className={`absolute inset-0 flex flex-col items-center transition-all duration-1000 ease-in-out ${
              index === current
                ? "z-10 translate-x-0 opacity-100"
                : index < current
                  ? "z-0 -translate-x-8 opacity-0"
                  : "z-0 translate-x-8 opacity-0"
            }`}
            aria-hidden={index !== current}
          >
            <h1 className="font-light leading-tight text-white">
              <span className="block font-[var(--font-script)] text-5xl font-normal text-[var(--color-gold)] sm:text-6xl lg:text-7xl">
                {t(s.titleKey)}
              </span>
              <span className="block text-4xl sm:text-5xl lg:text-6xl">{t(s.subtitleKey)}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base font-light tracking-wide text-white/80 sm:text-lg">
              {t(s.descKey)}
            </p>
            <div className="mt-7">
              <Link href={s.ctaLink} className="btn btn-primary">
                {t(s.ctaKey)}
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-2">
        {SLIDE_KEYS.map((s, index) => (
          <button
            key={s.titleKey}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === current ? "w-8 bg-[var(--color-gold)]" : "w-2 bg-white/30 hover:bg-white/50"
            }`}
            aria-label={`Show slide ${index + 1}: ${t(s.titleKey)} ${t(s.subtitleKey)}`}
          />
        ))}
      </div>

      <div className="absolute bottom-[-72px] left-1/2 hidden -translate-x-1/2 animate-bounce sm:block">
        <div className="flex h-10 w-6 items-center justify-center rounded-full border-2 border-white/30">
          <div className="mt-1 h-2 w-1 animate-pulse rounded-full bg-white/60" />
        </div>
      </div>
    </div>
  );
}
