"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api, Tour } from "@/lib/api";
import { useLocalized } from "@/lib/useLocalized";
import PackageCard from "@/components/PackageCard";
import { useLanguage } from "@/lib/i18n";

const CATEGORY_KEYS = [
  { key: "all", labelKey: "filter_all" },
  { key: "wildlife", labelKey: "filter_wildlife" },
  { key: "family", labelKey: "filter_family" },
  { key: "honeymoon", labelKey: "filter_honeymoon" },
] as const;

export default function TourFilter({ tours: initial }: { tours: Tour[] }) {
  const { t } = useLanguage();
  const tours = useLocalized(initial, (lang) => api.getTours(undefined, lang));
  const [active, setActive] = useState("all");
  const filtered = active === "all" ? tours : tours.filter((t) => t.category === active);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--color-surface)] p-4 shadow-sm">
        {CATEGORY_KEYS.map((c) => (
          <button
            key={c.key}
            onClick={() => setActive(c.key)}
            className={`relative rounded-full px-4.5 py-2.5 text-sm font-semibold transition-colors ${
              active === c.key ? "text-white" : "text-[var(--color-ink)]"
            }`}
          >
            {active === c.key && (
              <motion.span
                layoutId="tour-filter-pill"
                className="absolute inset-0 rounded-full bg-[var(--color-primary)]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{t(c.labelKey)}</span>
          </button>
        ))}
      </div>
      {/* PackageCard renders its own `position: sticky` root directly as a
          motion.div (for the enter/exit fade) — no wrapper div here, since
          sticky's containing block is this element's immediate parent, and
          any extra nesting per card breaks the stacking-cards scroll effect. */}
      <div className="space-y-4 sm:space-y-6 md:space-y-8">
        <AnimatePresence mode="popLayout">
          {filtered.map((t, i) => (
            <PackageCard key={t.slug} t={t} index={i} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
