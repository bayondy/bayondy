"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, PlayCircle } from "lucide-react";
import type { SyllabusModule } from "@/types/firestore";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";

interface SyllabusProps {
  syllabus: SyllabusModule[];
  lang?: AppLang;
  previewLessonTitles?: string[];
}

export function Syllabus({
  syllabus,
  lang = DEFAULT_APP_LANG,
  previewLessonTitles = [],
}: SyllabusProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]));

  if (!syllabus || syllabus.length === 0) {
    return null;
  }

  const totalLessons = syllabus.reduce(
    (sum, mod) => sum + (mod.lessons?.length || 0),
    0
  );
  const allOpen = openIndices.size >= syllabus.length;

  const toggleModule = (modIdx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(modIdx)) next.delete(modIdx);
      else next.add(modIdx);
      return next;
    });
  };

  const toggleAll = () => {
    if (allOpen) {
      setOpenIndices(new Set());
    } else {
      setOpenIndices(new Set(syllabus.map((_, idx) => idx)));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-2xl sm:text-[1.75rem] text-ice-white tracking-[-0.02em] leading-tight">
            {t("catalogue.programme", lang)}
          </h2>
          <p className="font-sans text-sm text-slate-600 dark:text-zinc-400 tabular-nums">
            {syllabus.length}{" "}
            {syllabus.length > 1
              ? t("catalogue.modules", lang)
              : t("catalogue.moduleSingulier", lang)}
            {" · "}
            {totalLessons}{" "}
            {totalLessons > 1
              ? t("catalogue.lecons", lang)
              : t("catalogue.leconSingulier", lang)}
          </p>
        </div>

        {syllabus.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-xs font-sans font-semibold text-slate-800 dark:text-zinc-200 hover:text-[var(--home-orange-light)] hover:border-[var(--home-orange)]/45 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
          >
            {allOpen
              ? t("catalogue.toutReplier", lang)
              : t("catalogue.toutDeplier", lang)}
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] divide-y divide-[var(--border-subtle)] overflow-hidden">
        {syllabus.map((mod, modIdx) => {
          const lessonCount = mod.lessons?.length || 0;
          const isOpen = openIndices.has(modIdx);
          const lessonsLabel =
            lessonCount > 1
              ? t("catalogue.lecons", lang)
              : t("catalogue.leconSingulier", lang);

          return (
            <div key={`mod-${modIdx}`}>
              <button
                type="button"
                onClick={() => toggleModule(modIdx)}
                aria-expanded={isOpen}
                className={`w-full flex items-center justify-between gap-3 sm:gap-4 px-4 py-3.5 sm:px-6 sm:py-[18px] text-left cursor-pointer min-h-[54px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--home-orange-light)] ${
                  isOpen
                    ? "bg-[var(--surface-well)]/65"
                    : "hover:bg-[var(--surface-well)]/45"
                }`}
              >
                <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                  <span
                    className={`w-5 sm:w-6 shrink-0 font-mono text-xs font-semibold tabular-nums transition-colors ${
                      isOpen
                        ? "text-[var(--home-orange-light)]"
                        : "text-slate-500 dark:text-zinc-500"
                    }`}
                  >
                    {String(modIdx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-display font-semibold text-[15px] sm:text-[17px] tracking-[-0.01em] text-ice-white block leading-snug break-words">
                      {mod.title}
                    </span>
                    <span className="font-sans text-xs text-slate-600 dark:text-zinc-400 sm:hidden tabular-nums block">
                      {lessonCount} {lessonsLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-3.5 shrink-0">
                  <span className="font-sans text-[13px] font-medium text-slate-600 dark:text-zinc-400 hidden sm:inline tabular-nums whitespace-nowrap">
                    {lessonCount} {lessonsLabel}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                      isOpen
                        ? "rotate-180 text-[var(--home-orange-light)]"
                        : "text-slate-500 dark:text-zinc-400"
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 py-1.5 border-t border-[var(--border-faint)] bg-[var(--surface-well)]/35">
                      <ul className="pl-5 sm:pl-10 divide-y divide-[var(--border-faint)]">
                        {mod.lessons?.map((lesson, lessonIdx) => {
                          const normalizedTitle = (lesson.title || "").trim().toLowerCase();
                          const isPreview =
                            normalizedTitle.length > 0 &&
                            previewLessonTitles.some(
                              (pt) => pt.trim().toLowerCase() === normalizedTitle
                            );
                          return (
                            <li
                              key={`mod-${modIdx}-l-${lessonIdx}`}
                              className="py-2.5 sm:py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4"
                            >
                              <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0 flex-1">
                                <span className="w-5 shrink-0 font-mono text-[11px] font-medium text-slate-500 dark:text-zinc-500 tabular-nums">
                                  {String(lessonIdx + 1).padStart(2, "0")}
                                </span>
                                <PlayCircle
                                  className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0 self-center"
                                  strokeWidth={1.8}
                                  aria-hidden="true"
                                />
                                <span className="font-sans text-sm sm:text-[15px] font-medium text-slate-800 dark:text-zinc-200 leading-relaxed break-words">
                                  {lesson.title}
                                </span>
                              </div>
                              {isPreview && (
                                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[var(--home-orange-light)] shrink-0 whitespace-nowrap pl-7 sm:pl-0">
                                  <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>{t("lecteur.apercuGratuitBadge", lang)}</span>
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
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
