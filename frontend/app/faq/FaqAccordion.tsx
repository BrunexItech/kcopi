"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";

const FAQ_KEYS = [
  ["faq_1_q", "faq_1_a"],
  ["faq_2_q", "faq_2_a"],
  ["faq_3_q", "faq_3_a"],
  ["faq_4_q", "faq_4_a"],
  ["faq_5_q", "faq_5_a"],
  ["faq_6_q", "faq_6_a"],
  ["faq_7_q", "faq_7_a"],
  ["faq_8_q", "faq_8_a"],
  ["faq_9_q", "faq_9_a"],
] as const;

export default function FaqAccordion() {
  const { t } = useLanguage();
  const faqs = useMemo(() => FAQ_KEYS.map(([qKey, aKey]) => [t(qKey), t(aKey)] as const), [t]);
  const [query, setQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(([question, answer]) => (question + answer).toLowerCase().includes(q));
  }, [query, faqs]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("faq_search_placeholder")}
        className="mb-8 w-full rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] px-5 py-4"
      />
      <div>
        {filtered.map(([question, answer], i) => {
          const open = openIndex === i;
          return (
            <div key={question} className="border-b border-[var(--color-line)]">
              <button
                onClick={() => setOpenIndex(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left font-[var(--font-display)] text-lg"
              >
                <span>{question}</span>
                <span
                  className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full border border-[var(--color-line)] transition-transform ${
                    open ? "rotate-45 border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : ""
                  }`}
                >
                  +
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-6 text-[var(--color-ink-soft)]">{answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
