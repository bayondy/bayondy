"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface FaqListProps {
  accent?: "brand" | "orange";
}

export function FaqList({ accent = "brand" }: FaqListProps = {}) {
  void accent;
  const { t } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    { q: t("faq.q1"), a: t("faq.r1") },
    { q: t("faq.q2"), a: t("faq.r2") },
    { q: t("faq.q3"), a: t("faq.r3") },
    { q: t("faq.q4"), a: t("faq.r4") },
    { q: t("faq.q5"), a: t("faq.r5") },
  ];

  return (
    <div className="border-t border-b border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
      {faqs.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-trigger-${index}`;

        return (
          <div key={index}>
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full py-4 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer select-none font-display font-semibold text-base sm:text-xl text-ice-white min-h-[54px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] hover:text-[var(--home-orange-light)] transition-colors"
            >
              <span className="pr-2 sm:pr-4">{item.q}</span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-200 ${
                  isOpen
                    ? "text-[var(--home-orange-light)]"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
                aria-hidden="true"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-4 sm:pb-6 text-[14.5px] sm:text-[17px] text-slate-600 dark:text-zinc-300 font-sans leading-relaxed max-w-2xl">
                    {item.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default FaqList;
