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
      className={`rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden flex flex-col min-h-0 ${className}`}
    >
      {/* En-tête contrasté unifié : Progression globale + Liste des leçons */}
      <div className="surface-contrast relative px-4 py-4 sm:px-5 sm:py-5 overflow-hidden shrink-0">
        <div
          className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(255,91,34,0.28) 0%, transparent 72%)",
          }}
          aria-hidden="true"
        />

        <div
          className={`relative z-10 ${
            theaterMode
              ? "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-8"
              : "space-y-3.5"
          }`}
        >
          <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#FF8A60]">
                {t("lecteur.progressionGlobale")}
              </p>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#F4F6FA] leading-tight">
                {t("lecteur.listeLecons")}
              </h3>
            </div>

            <div className="text-right shrink-0 tabular-nums">
              <span className="font-display font-extrabold text-2xl sm:text-[1.65rem] leading-none text-[#F4F6FA] block">
                {percentage}%
              </span>
              <span className="font-mono text-[11px] text-zinc-400 mt-1 block">
                {resolvedCompletedCount}/{totalLessons} {lessonsUnitLabel}
              </span>
            </div>
          </div>

          <div
            className={`w-full h-1.5 rounded-full bg-white/10 overflow-hidden ${
              theaterMode ? "lg:max-w-xs shrink-0" : ""
            }`}
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${t("mesFormations.progression")}: ${percentage}%`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#E04814] via-[#FF5B22] to-[#FF8A60] transition-[width] duration-300 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Barre de recherche intégrée */}
      {totalLessons > 4 && (
        <div className="shrink-0 px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-[var(--border-subtle)] bg-[var(--surface-well)]/55">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("lecteur.rechercherLecon")}
              aria-label={t("lecteur.rechercherLecon")}
              className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-xl text-base sm:text-sm bg-[var(--deep-navy)] text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-brand-light focus:border-transparent transition-shadow"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("lecteur.commentaireAnnuler")}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-300 hover:text-ice-white cursor-pointer"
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
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-well)]/40 dark:bg-[var(--surface-well)]/65 divide-y divide-[var(--border-faint)] overflow-hidden"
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
                            className={`relative w-full min-h-[46px] px-3.5 py-2.5 flex items-start justify-between gap-2.5 text-left transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-light cursor-pointer ${
                              isCurrent
                                ? "bg-[var(--surface-active)] text-ice-white before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-[var(--brand)]"
                                : "hover:bg-[var(--deep-navy)]/80 dark:hover:bg-[var(--surface-subtle)]/70 text-slate-800 dark:text-zinc-100"
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <span className="w-5 h-5 mt-0.5 flex items-center justify-center shrink-0">
                                {isCurrent ? (
                                  <span className="w-5 h-5 rounded-full bg-brand text-[var(--brand-fg)] flex items-center justify-center shadow-xs shadow-[var(--brand-glow)]">
                                    <Play
                                      className="w-2.5 h-2.5 fill-current translate-x-[0.5px]"
                                      aria-hidden="true"
                                    />
                                  </span>
                                ) : isCompleted ? (
                                  <Check
                                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                                    strokeWidth={2.5}
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500 dark:text-zinc-400">
                                    {displayNumber}
                                  </span>
                                )}
                              </span>

                              <span
                                className={`font-sans text-[13px] sm:text-sm leading-snug line-clamp-2 break-words ${
                                  isCurrent
                                    ? "font-semibold text-ice-white"
                                    : isCompleted
                                    ? "font-medium text-slate-800 dark:text-zinc-100"
                                    : "font-normal text-slate-700 dark:text-zinc-200"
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
