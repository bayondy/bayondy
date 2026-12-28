"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Play, RotateCcw, Search, X } from "lucide-react";
import type { LessonWithId } from "@/lib/learning/queries";
import { formatDuration } from "@/lib/courses/format";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface LessonListProps {
  lessons: LessonWithId[];
  currentLessonId: string;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
  completedCount?: number;
  theaterMode?: boolean;
  className?: string;
}

interface GroupedModule {
  key: string;
  index: number;
  title: string;
  lessons: LessonWithId[];
  completedCount: number;
}

export function LessonList({
  lessons,
  currentLessonId,
  completedLessonIds,
  onSelectLesson,
  completedCount,
  theaterMode = false,
  className = "",
}: LessonListProps) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedKeys, setCollapsedKeys] = useState<Set<string>>(() => new Set());
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const totalLessons = lessons.length;
  const resolvedCompletedCount = useMemo(() => {
    if (typeof completedCount === "number") {
      return Math.min(Math.max(0, completedCount), totalLessons);
    }
    return lessons.filter((l) => completedSet.has(l.id)).length;
  }, [completedCount, lessons, completedSet, totalLessons]);

  const percentage =
    totalLessons > 0 ? Math.round((resolvedCompletedCount / totalLessons) * 100) : 0;

  const modules = useMemo(() => {
    const grouped: GroupedModule[] = [];
    const moduleMap = new Map<string, GroupedModule>();

    for (const lesson of lessons) {
      const matches =
        !normalizedQuery ||
        lesson.title.toLowerCase().includes(normalizedQuery) ||
        (lesson.moduleTitle || "").toLowerCase().includes(normalizedQuery);
      if (!matches) continue;

      const rawKey = lesson.moduleTitle || lesson.moduleId || t("catalogue.moduleLabel");
      let mod = moduleMap.get(rawKey);
      if (!mod) {
        mod = {
          key: `${grouped.length}-${rawKey}`,
          index: grouped.length + 1,
          title: rawKey,
          lessons: [],
          completedCount: 0,
        };
        moduleMap.set(rawKey, mod);
        grouped.push(mod);
      }
      mod.lessons.push(lesson);
      if (completedSet.has(lesson.id)) {
        mod.completedCount += 1;
      }
    }

    return grouped;
  }, [lessons, normalizedQuery, completedSet, t]);

  const toggleModule = (modKey: string) => {
    setCollapsedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(modKey)) {
        next.delete(modKey);
      } else {
        next.add(modKey);
      }
      return next;
    });
  };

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

  const lessonsUnitLabel =
    totalLessons > 1 ? t("catalogue.lecons") : t("catalogue.leconSingulier");

  return (
    <div
      className={`rounded-xl bg-white border border-[#e7e2da] shadow-nudge overflow-hidden flex flex-col min-h-0 ${className}`}
    >
      {/* En-tête sombre quadrillé : Progression globale + Liste des leçons */}
      <div className="grid-on-ink relative px-4 py-4 sm:px-5 sm:py-5 overflow-hidden shrink-0 border-b border-[#141414]">
        <div
          className={`relative z-10 ${
            theaterMode
              ? "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-8"
              : "space-y-3.5"
          }`}
        >
          <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#c4a0fa]">
                {t("lecteur.progressionGlobale")}
              </p>
              <h3 className="font-heading font-medium text-lg sm:text-xl text-white leading-tight">
                {t("lecteur.listeLecons")}
              </h3>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <span className="font-heading font-semibold text-2xl sm:text-[1.65rem] leading-none text-white block">
                {percentage}%
              </span>
              <span className="font-mono text-[11px] text-white/60 mt-1 block">
                {resolvedCompletedCount}/{totalLessons} {lessonsUnitLabel}
              </span>
            </div>
          </div>

          <div
            className={`w-full h-2 rounded-sm bg-white/15 overflow-hidden ${
              theaterMode ? "lg:max-w-xs shrink-0" : ""
            }`}
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${t("mesFormations.progression")}: ${percentage}%`}
          >
            <div
              className="h-full bg-[#914bf1] transition-[width] duration-300 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Barre de recherche intégrée */}
      {totalLessons > 4 && (
        <div className="shrink-0 px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-[#e7e2da] bg-[#faf8f5]">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#88827a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("lecteur.rechercherLecon")}
              aria-label={t("lecteur.rechercherLecon")}
              className="w-full min-h-[38px] pl-9 pr-9 py-1.5 rounded-lg text-sm bg-white text-[#141414] placeholder:text-[#88827a] border border-[#e7e2da] focus:border-[#914bf1] focus:outline-none focus:ring-2 focus:ring-[#914bf1]/20 transition-shadow"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("lecteur.commentaireAnnuler")}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-[#88827a] hover:text-[#141414] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Liste des modules et leçons avec défilement discret */}
      <div
        ref={scrollContainerRef}
        className={`studio-scroll flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 ${
          theaterMode
            ? "max-h-[420px] grid grid-cols-1 lg:grid-cols-2 gap-4 items-start"
            : "max-h-[380px] lg:max-h-[520px] space-y-4"
        }`}
      >
        {modules.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center gap-3 py-8 text-center ${
              theaterMode ? "lg:col-span-2" : ""
            }`}
          >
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
          modules.map((mod) => {
            const isModuleOpen = Boolean(normalizedQuery) || !collapsedKeys.has(mod.key);
            const hasActiveLesson = mod.lessons.some((l) => l.id === currentLessonId);

            return (
              <div key={mod.key} className="space-y-2 min-w-0">
                {/* En-tête de module cliquable */}
                <button
                  type="button"
                  onClick={() => toggleModule(mod.key)}
                  aria-expanded={isModuleOpen}
                  className="w-full flex items-center justify-between gap-2 px-1 py-1 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded-md"
                >
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                        hasActiveLesson
                          ? "text-[var(--home-orange-light)]"
                          : "text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      {String(mod.index).padStart(2, "0")}
                    </span>
                    <h4 className="font-display font-semibold text-[13px] sm:text-sm text-ice-white group-hover:text-[var(--home-orange-light)] transition-colors line-clamp-1">
                      {mod.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-zinc-400">
                      {mod.completedCount}/{mod.lessons.length}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 transition-transform duration-200 ${
                        isModuleOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {/* Groupe architectural de leçons avec séparateurs fins */}
                {isModuleOpen && (
                  <ul
                    className="rounded-lg border border-[#e7e2da] bg-[#faf8f5] divide-y divide-[#e7e2da] overflow-hidden"
                    role="list"
                  >
                    {mod.lessons.map((lesson, lessonIdx) => {
                      const isCurrent = lesson.id === currentLessonId;
                      const isCompleted = completedSet.has(lesson.id);
                      const duration = formatDuration(lesson.durationMinutes);
                      const displayNumber = String(lesson.order || lessonIdx + 1).padStart(2, "0");

                      return (
                        <li key={lesson.id}>
                          <button
                            ref={isCurrent ? activeItemRef : undefined}
                            type="button"
                            onClick={() => onSelectLesson(lesson.id)}
                            aria-current={isCurrent ? "true" : undefined}
                            className={`relative w-full min-h-[46px] px-3.5 py-2.5 flex items-start justify-between gap-2.5 text-left transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#914bf1] cursor-pointer ${
                              isCurrent
                                ? "bg-[#f3ecfe] text-[#141414] before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-[#914bf1]"
                                : "hover:bg-white text-[#5f5b55]"
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <span className="w-5 h-5 mt-0.5 flex items-center justify-center shrink-0">
                                {isCurrent ? (
                                  <span className="w-5 h-5 rounded-md bg-[#914bf1] text-white flex items-center justify-center">
                                    <Play
                                      className="w-2.5 h-2.5 fill-current translate-x-[0.5px]"
                                      aria-hidden="true"
                                    />
                                  </span>
                                ) : isCompleted ? (
                                  <Check
                                    className="w-4 h-4 text-emerald-600"
                                    strokeWidth={2.5}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <span className="font-mono text-[11px] font-medium tabular-nums text-[#88827a]">
                                    {displayNumber}
                                  </span>
                                )}
                              </span>

                              <span
                                className={`font-sans text-[13px] sm:text-sm leading-snug line-clamp-2 break-words ${
                                  isCurrent
                                    ? "font-semibold text-[#141414]"
                                    : isCompleted
                                    ? "font-medium text-[#141414]"
                                    : "font-normal text-[#5f5b55]"
                                }`}
                              >
                                {lesson.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                              {isCurrent && isCompleted && (
                                <Check
                                  className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                                  strokeWidth={2.5}
                                  aria-hidden="true"
                                />
                              )}
                              {duration && (
                                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-zinc-400">
                                  {duration}
                                </span>
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
