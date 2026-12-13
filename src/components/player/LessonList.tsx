"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Play, RotateCcw, Search, X } from "lucide-react";
import type { LessonWithId } from "@/lib/learning/queries";
import { formatDuration } from "@/lib/courses/format";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface LessonListProps {
  lessons: LessonWithId[];
  currentLessonId: string;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
  className?: string;
}

interface GroupedModule {
  title: string;
  lessons: LessonWithId[];
  completedCount: number;
}

export function LessonList({
  lessons,
  currentLessonId,
  completedLessonIds,
  onSelectLesson,
  className = "",
}: LessonListProps) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const modules = useMemo(() => {
    const grouped: GroupedModule[] = [];
    const moduleMap = new Map<string, GroupedModule>();

    for (const lesson of lessons) {
      const matches =
        !normalizedQuery ||
        lesson.title.toLowerCase().includes(normalizedQuery) ||
        (lesson.moduleTitle || "").toLowerCase().includes(normalizedQuery);
      if (!matches) continue;

      const key = lesson.moduleTitle || lesson.moduleId || t("catalogue.moduleLabel");
      let mod = moduleMap.get(key);
      if (!mod) {
        mod = { title: key, lessons: [], completedCount: 0 };
        moduleMap.set(key, mod);
        grouped.push(mod);
      }
      mod.lessons.push(lesson);
      if (completedSet.has(lesson.id)) {
        mod.completedCount += 1;
      }
    }

    return grouped;
  }, [lessons, normalizedQuery, completedSet, t]);

  // Garde la leçon active visible dans le conteneur sans déplacer le scroll global de la fenêtre
  useEffect(() => {
    const container = scrollContainerRef.current;
    const item = activeItemRef.current;
    if (!container || !item) return;

    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;

    if (itemTop < viewTop + 12) {
      container.scrollTop = Math.max(0, itemTop - 16);
    } else if (itemBottom > viewBottom - 12) {
      container.scrollTop = itemBottom - container.clientHeight + 16;
    }
  }, [currentLessonId]);

  return (
    <div className={`flex flex-col min-h-0 ${className}`}>
      <div className="shrink-0 space-y-3 pb-3.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-semibold text-base sm:text-lg text-ice-white">
            {t("lecteur.listeLecons")}
          </h3>
          <span className="font-mono text-xs font-medium tabular-nums text-slate-600 dark:text-zinc-300">
            {lessons.length}{" "}
            {lessons.length > 1
              ? t("catalogue.lecons")
              : t("catalogue.leconSingulier")}
          </span>
        </div>

        {lessons.length > 4 && (
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-600 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("lecteur.rechercherLecon")}
              aria-label={t("lecteur.rechercherLecon")}
              className="w-full min-h-[42px] pl-9 pr-10 py-2 rounded-xl text-base sm:text-sm bg-white dark:bg-[var(--surface-well)] text-slate-900 dark:text-ice-white placeholder:text-slate-600 dark:placeholder:text-zinc-400 border border-[var(--border-strong)] dark:border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("lecteur.commentaireAnnuler")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-300 hover:text-ice-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto pt-4 pr-0.5 space-y-5 max-h-[320px] lg:max-h-[480px]"
      >
        {modules.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
            <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300">
              {t("lecteur.aucuneLeconTrouvee")}
            </p>
            {normalizedQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[var(--surface-well)] hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs font-sans font-medium text-brand-light cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("lecteur.commentaireAnnuler")}</span>
              </button>
            )}
          </div>
        ) : (
          modules.map((mod, modIdx) => (
            <div key={`mod-${modIdx}-${mod.title}`} className="space-y-2">
              {/* Titre du module + progression du module */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-semibold text-brand-light shrink-0 tabular-nums">
                    {t("catalogue.moduleLabel")} {modIdx + 1}
                  </span>
                  <span className="text-slate-600 dark:text-zinc-400" aria-hidden="true">
                    ·
                  </span>
                  <h4 className="font-sans font-medium text-xs sm:text-sm text-slate-800 dark:text-zinc-100 truncate">
                    {mod.title}
                  </h4>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-slate-700 dark:text-zinc-300 shrink-0">
                  {mod.completedCount}/{mod.lessons.length}
                </span>
              </div>

              {/* Liste des leçons du module */}
              <ul className="space-y-1.5" role="list">
                {mod.lessons.map((lesson, lessonIdx) => {
                  const isCurrent = lesson.id === currentLessonId;
                  const isCompleted = completedSet.has(lesson.id);
                  const duration = formatDuration(lesson.durationMinutes);

                  return (
                    <li key={lesson.id}>
                      <button
                        ref={isCurrent ? activeItemRef : undefined}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light cursor-pointer ${
                          isCurrent
                            ? "bg-[var(--surface-active)] border border-[var(--home-orange-vivid)]/65 ring-1 ring-[var(--home-orange-vivid)]/25 text-ice-white shadow-sm shadow-[var(--brand-glow-soft)]"
                            : "bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] shadow-2xs dark:shadow-none text-slate-800 dark:text-zinc-100"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-mono tabular-nums transition-colors ${
                              isCurrent
                                ? "bg-brand text-[var(--brand-fg)] font-bold"
                                : isCompleted
                                ? "bg-[var(--surface-active)] text-brand-light border border-[var(--home-orange-vivid)]/45"
                                : "bg-[var(--surface-well)] dark:bg-deep-navy border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300"
                            }`}
                          >
                            {isCurrent ? (
                              <Play className="w-3 h-3 fill-current translate-x-[0.5px]" aria-hidden="true" />
                            ) : isCompleted ? (
                              <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                            ) : (
                              lesson.order || lessonIdx + 1
                            )}
                          </span>

                          <span
                            className={`font-sans text-xs sm:text-sm truncate leading-snug ${
                              isCurrent
                                ? "font-semibold text-ice-white"
                                : isCompleted
                                ? "text-slate-900 dark:text-zinc-100 font-medium"
                                : "text-slate-700 dark:text-zinc-200"
                            }`}
                          >
                            {lesson.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isCurrent && isCompleted && (
                            <Check
                              className="w-3.5 h-3.5 text-brand-light shrink-0"
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                          )}
                          {duration && (
                            <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-zinc-300">
                              {duration}
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
