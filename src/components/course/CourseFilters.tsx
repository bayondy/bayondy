"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LayoutGrid, List, RotateCcw, Search } from "lucide-react";
import type { CourseLanguage, CourseLevel, PublicCourse } from "@/types/firestore";
import {
  computeCatalogFilterCounts,
  extractCatalogFilterOptions,
  filterCatalogCourses,
  type CatalogSortOption,
} from "@/lib/courses/catalog";
import { CourseCard } from "./CourseCard";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseFiltersProps {
  courses: PublicCourse[];
}

export function CourseFilters({ courses }: CourseFiltersProps) {
  const { t } = useI18n();
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | "all">("all");
  const [selectedLanguage, setSelectedLanguage] = useState<CourseLanguage | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<CatalogSortOption>("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { levels, languages } = useMemo(
    () => extractCatalogFilterOptions(courses),
    [courses]
  );

  const counts = useMemo(
    () => computeCatalogFilterCounts(courses),
    [courses]
  );

  const filteredCourses = useMemo(
    () =>
      filterCatalogCourses(
        courses,
        selectedLevel,
        selectedLanguage,
        searchQuery,
        sortOption
      ),
    [courses, selectedLevel, selectedLanguage, searchQuery, sortOption]
  );

  const hasActiveFilter =
    selectedLevel !== "all" ||
    selectedLanguage !== "all" ||
    searchQuery.trim().length > 0;

  const handleReset = () => {
    setSelectedLevel("all");
    setSelectedLanguage("all");
    setSearchQuery("");
    setSortOption("default");
  };

  const gridClasses =
    viewMode === "list"
      ? "flex flex-col gap-5"
      : filteredCourses.length === 1
        ? "grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 items-stretch"
        : filteredCourses.length === 2
          ? "grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 items-stretch"
          : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch";

  return (
    <div className="space-y-8">
      {/* Barre de recherche, tri, vue et filtres */}
      <section
        aria-label={`${t("catalogue.filtreNiveau")} / ${t("catalogue.filtreLangue")}`}
        className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-600 dark:text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("catalogue.rechercher")}
              aria-label={t("catalogue.rechercher")}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] transition-shadow"
            />
          </div>

          <div className="flex items-center justify-between gap-2.5 shrink-0">
            <div className="relative flex-1 sm:flex-none min-w-0">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as CatalogSortOption)}
                aria-label={t("catalogue.triLabel")}
                className="w-full appearance-none min-h-[44px] pl-3.5 pr-9 py-2 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-ice-white font-sans text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--home-orange-light)] cursor-pointer"
              >
                <option value="default">{t("catalogue.triDefaut")}</option>
                <option value="price-asc">{t("catalogue.triPrixCroissant")}</option>
                <option value="duration-desc">{t("catalogue.triDureeDesc")}</option>
                <option value="lessons-desc">{t("catalogue.triLeconsDesc")}</option>
              </select>
              <ChevronDown
                className="w-4 h-4 text-slate-500 dark:text-zinc-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            <div
              className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0"
              role="group"
              aria-label={`${t("catalogue.vueGrille")} / ${t("catalogue.vueListe")}`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label={t("catalogue.vueGrille")}
                title={t("catalogue.vueGrille")}
                className={`min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                  viewMode === "grid"
                    ? "bg-[#0F1219] text-white dark:bg-[var(--home-orange)] dark:text-[var(--home-orange-fg)]"
                    : "text-slate-600 dark:text-zinc-300 hover:text-ice-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t("catalogue.vueGrille")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label={t("catalogue.vueListe")}
                title={t("catalogue.vueListe")}
                className={`min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                  viewMode === "list"
                    ? "bg-[#0F1219] text-white dark:bg-[var(--home-orange)] dark:text-[var(--home-orange-fg)]"
                    : "text-slate-600 dark:text-zinc-300 hover:text-ice-white"
                }`}
              >
                <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t("catalogue.vueListe")}</span>
              </button>
            </div>
          </div>
        </div>

        {(levels.length > 0 || languages.length > 0) && (
          <div className="pt-3.5 border-t border-[var(--border-faint)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Filtre par niveau */}
            {levels.length > 0 && (
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400 shrink-0">
                  {t("catalogue.filtreNiveau")}
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
                  {(["all", ...levels] as Array<CourseLevel | "all">).map((level) => {
                    const isActive = selectedLevel === level;
                    const label =
                      level === "all"
                        ? t("catalogue.filtreTout")
                        : t(`catalogue.niveaux.${level}`);
                    const count =
                      level === "all" ? counts.all : counts.byLevel[level] ?? 0;

                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSelectedLevel(level)}
                        aria-pressed={isActive}
                        className={`relative min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                          isActive
                            ? "text-white dark:text-[var(--home-orange-fg)] font-semibold"
                            : "text-slate-700 dark:text-zinc-300 hover:text-ice-white font-medium"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="catalog-level-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#0F1219] dark:bg-[var(--home-orange)] shadow-xs"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{label}</span>
                          <span
                            className={`text-[11px] tabular-nums ${
                              isActive
                                ? "opacity-80"
                                : "text-slate-500 dark:text-zinc-400"
                            }`}
                          >
                            ({count})
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filtre par langue */}
            {languages.length > 0 && (
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400 shrink-0">
                  {t("catalogue.filtreLangue")}
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
                  {(["all", ...languages] as Array<CourseLanguage | "all">).map((language) => {
                    const isActive = selectedLanguage === language;
                    const label =
                      language === "all"
                        ? t("catalogue.filtreTout")
                        : t(`catalogue.langues.${language}`);
                    const count =
                      language === "all"
                        ? counts.all
                        : counts.byLanguage[language] ?? 0;

                    return (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setSelectedLanguage(language)}
                        aria-pressed={isActive}
                        className={`relative min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-sans transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                          isActive
                            ? "text-white dark:text-[var(--home-orange-fg)] font-semibold"
                            : "text-slate-700 dark:text-zinc-300 hover:text-ice-white font-medium"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="catalog-language-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#0F1219] dark:bg-[var(--home-orange)] shadow-xs"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          <span>{label}</span>
                          <span
                            className={`text-[11px] tabular-nums ${
                              isActive
                                ? "opacity-80"
                                : "text-slate-500 dark:text-zinc-400"
                            }`}
                          >
                            ({count})
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Titre de section « Disponibles maintenant » */}
      <section id="disponibles" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display font-bold text-2xl sm:text-[1.75rem] text-ice-white tracking-[-0.02em]">
              {t("catalogue.disponiblesMaintenant")}
            </h2>
            <span
              className="font-mono text-xs sm:text-sm font-semibold text-[var(--home-orange-light)] tabular-nums"
              aria-label={`${filteredCourses.length}`}
            >
              {String(filteredCourses.length).padStart(2, "0")}
            </span>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-sans font-semibold text-slate-700 dark:text-ice-white/80 hover:text-[var(--home-orange-light)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("catalogue.reinitialiserFiltres")}</span>
            </button>
          )}
        </div>

        {/* Grille ou Liste des formations filtrées */}
        {filteredCourses.length > 0 ? (
          <motion.div layout className={gridClasses}>
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course) => (
                <motion.div
                  key={course.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <CourseCard course={course} layout={viewMode} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-8 sm:p-10 text-center space-y-4">
            <p className="font-display font-semibold text-lg sm:text-xl text-ice-white">
              {t("catalogue.aucunResultat")}
            </p>
            <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-300 max-w-md mx-auto">
              {t("catalogue.aucunResultatDescription")}
            </p>
            {hasActiveFilter && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF7847] dark:to-brand text-[var(--brand-fg)] text-sm font-bold transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_-4px_var(--brand-glow)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t("catalogue.reinitialiserFiltres")}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default CourseFilters;
