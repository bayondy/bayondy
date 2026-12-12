"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  PlayCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import type { CourseLanguage, CourseLevel, PublicCourse } from "@/types/firestore";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { StudentShell } from "@/components/student/StudentShell";
import { CoursePaymentModal } from "@/components/payment/CoursePaymentModal";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import {
  extractCatalogFilterOptions,
  type CatalogSortOption,
} from "@/lib/courses/catalog";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { formatDuration } from "@/lib/courses/format";
import { formatMonCashAmountHTG } from "@/lib/moncash/buttonDisplay";
import {
  computeStudentMarketplaceSummary,
  filterStudentMarketplaceCourses,
  isCourseOwnedByStudent,
  type StudentMarketplaceAvailability,
} from "@/lib/learning/catalog";
import {
  getAllCoursesForAdmin,
  getMyEnrollments,
  getPublishedCoursesClient,
} from "@/lib/learning/queries";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface StudentCatalogueClientProps {
  initialCourses: PublicCourse[];
}

export function StudentCatalogueClient({
  initialCourses,
}: StudentCatalogueClientProps) {
  const { t, localize } = useI18n();
  const { user, loading: authLoading, isAdmin } = useRequireAuth();

  const [courses, setCourses] = useState<PublicCourse[]>(initialCourses);
  const [ownedCourseIds, setOwnedCourseIds] = useState<Set<string>>(new Set());
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [availability, setAvailability] =
    useState<StudentMarketplaceAvailability>("all");
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | "all">("all");
  const [selectedLanguage, setSelectedLanguage] = useState<CourseLanguage | "all">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<CatalogSortOption>("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [paymentModalCourse, setPaymentModalCourse] =
    useState<PublicCourse | null>(null);

  const loadCatalogData = useCallback(
    async (uid: string, admin: boolean) => {
      const [enrollments, clientCourses] = await Promise.all([
        getMyEnrollments(uid),
        initialCourses.length > 0 && !admin
          ? Promise.resolve(initialCourses)
          : (admin
              ? getAllCoursesForAdmin().then((list) =>
                  list
                    .filter((c) => c.status === "published")
                    .map(
                      (c): PublicCourse => ({
                        id: c.id,
                        slug: c.slug,
                        title: c.title,
                        shortDescription: c.shortDescription,
                        description: c.description,
                        priceUSD: c.priceUSD ?? null,
                        priceHTG: c.priceHTG ?? null,
                        coverUrl: c.coverUrl ?? null,
                        level: c.level ?? "debutant",
                        language: c.language ?? "ht",
                        durationMinutes: c.durationMinutes ?? 0,
                        lessonsCount: c.lessonsCount ?? 0,
                        syllabus: Array.isArray(c.syllabus) ? c.syllabus : [],
                      })
                    )
                )
              : getPublishedCoursesClient()
            ).catch(() => initialCourses),
      ]);

      const nextOwned = new Set<string>();
      for (const enr of enrollments) {
        if (enr.status === "active" && enr.courseId) {
          nextOwned.add(enr.courseId);
        }
      }

      return {
        nextCourses: clientCourses.length > 0 ? clientCourses : initialCourses,
        nextOwned,
      };
    },
    [initialCourses]
  );

  useEffect(() => {
    if (authLoading || !user?.uid) return;
    let cancelled = false;

    loadCatalogData(user.uid, isAdmin)
      .then(({ nextCourses, nextOwned }) => {
        if (!cancelled) {
          setCourses(nextCourses);
          setOwnedCourseIds(nextOwned);
          setDataLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(t("catalogueClient.erreurChargement"));
          setDataLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.uid, isAdmin, loadCatalogData, t]);

  const handleRetry = () => {
    if (!user?.uid) return;
    setDataLoading(true);
    setError(null);
    loadCatalogData(user.uid, isAdmin)
      .then(({ nextCourses, nextOwned }) => {
        setCourses(nextCourses);
        setOwnedCourseIds(nextOwned);
        setDataLoading(false);
      })
      .catch(() => {
        setError(t("catalogueClient.erreurChargement"));
        setDataLoading(false);
      });
  };

  const { levels, languages } = useMemo(
    () => extractCatalogFilterOptions(courses),
    [courses]
  );

  const summary = useMemo(
    () => computeStudentMarketplaceSummary(courses, ownedCourseIds, isAdmin),
    [courses, ownedCourseIds, isAdmin]
  );

  const filteredCourses = useMemo(
    () =>
      filterStudentMarketplaceCourses(courses, {
        ownedCourseIds,
        isAdmin,
        availability,
        level: selectedLevel,
        language: selectedLanguage,
        query: searchQuery,
        sort: sortOption,
      }),
    [
      courses,
      ownedCourseIds,
      isAdmin,
      availability,
      selectedLevel,
      selectedLanguage,
      searchQuery,
      sortOption,
    ]
  );

  const hasActiveFilter =
    availability !== "all" ||
    selectedLevel !== "all" ||
    selectedLanguage !== "all" ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setAvailability("all");
    setSelectedLevel("all");
    setSelectedLanguage("all");
    setSearchQuery("");
    setSortOption("default");
  };

  return (
    <StudentShell
      pageTitle={t("catalogueClient.titre")}
      pageSubtitle={t("mesFormations.navApprendre")}
    >
      {authLoading || dataLoading ? (
        <div className="space-y-6 animate-pulse" aria-hidden="true">
          <div className="h-52 rounded-3xl bg-[#0B0D12] border border-white/10" />
          <div className="h-16 rounded-2xl bg-deep-navy border border-[var(--border-subtle)]" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-3xl bg-deep-navy border border-[var(--border-subtle)]"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl bg-deep-navy border border-red-200 dark:border-red-500/20 shadow-[var(--card-shadow)] my-8 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-sans text-sm text-slate-700 dark:text-ice-white/80 mb-6">
            {error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--surface-elevated)] hover:border-brand/50 border border-[var(--border-strong)] text-ice-white font-sans text-sm inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t("catalogueClient.reessayer")}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {/* Bannière studio sombre inspirée MAE School */}
          <section className="relative overflow-hidden rounded-3xl bg-[#0B0D12] border border-white/10 p-6 sm:p-8 lg:p-9 text-white shadow-[0_24px_60px_-28px_rgba(11,13,18,0.85)]">
            <div
              className="pointer-events-none absolute -top-28 -right-20 w-80 h-80 rounded-full opacity-45"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,91,34,0.36) 0%, rgba(255,91,34,0.08) 45%, transparent 72%)",
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none hidden sm:block absolute -bottom-24 right-10 w-64 h-64 rounded-full border border-white/[0.06]"
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-6">
              <div className="space-y-2.5 max-w-2xl">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5B22]">
                  {t("catalogueClient.heroKicker")}
                </p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.65rem] tracking-[-0.03em] leading-[1.06] text-white text-balance">
                  {t("catalogueClient.heroTitrePrefix")}
                  <span className="text-[#FF5B22]">
                    {t("catalogueClient.heroTitreAccent")}
                  </span>
                </h1>
                <p className="font-sans text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl">
                  {t("catalogueClient.sousTitre")}
                </p>
              </div>

              {courses.length > 0 && (
                <div
                  className="inline-grid grid-cols-3 sm:inline-flex items-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-white/[0.06] border border-white/10 backdrop-blur-xs w-full sm:w-auto"
                  role="group"
                  aria-label={t("catalogueClient.titre")}
                >
                  {(
                    [
                      {
                        key: "all",
                        label: t("catalogueClient.filtreToutes"),
                        count: summary.totalCount,
                      },
                      {
                        key: "available",
                        label: t("catalogueClient.filtreDisponibles"),
                        count: summary.availableCount,
                      },
                      {
                        key: "owned",
                        label: t("catalogueClient.filtreMesAcces"),
                        count: summary.ownedCount,
                      },
                    ] as Array<{
                      key: StudentMarketplaceAvailability;
                      label: string;
                      count: number;
                    }>
                  ).map((tab) => {
                    const active = availability === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setAvailability(tab.key)}
                        aria-pressed={active}
                        className={`min-h-[42px] px-3 sm:px-4 py-2 rounded-xl sm:rounded-full font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] ${
                          active
                            ? "bg-white text-[#0B0D12] shadow-sm"
                            : "text-zinc-300 hover:text-white"
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
                            active
                              ? "bg-[#FF5B22] text-white"
                              : "bg-white/10 text-zinc-200"
                          }`}
                        >
                          {tab.count}
                        </span>
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* En-tête éditorial numéroté 01 + compteur */}
          {courses.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em]">
                  <span className="font-bold text-[#FF5B22] tabular-nums">
                    01
                  </span>
                  <span className="w-6 h-px bg-[var(--border-strong)]" aria-hidden="true" />
                  <span className="text-slate-600 dark:text-zinc-400">
                    {t("catalogueClient.sectionListeEyebrow")}
                  </span>
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] text-ice-white">
                  {t("catalogueClient.sectionListeTitre")}
                </h2>
                <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
                  {t("catalogueClient.paiementDirectInfo")}
                </p>
              </div>

              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-zinc-200 tabular-nums shrink-0">
                {filteredCourses.length}{" "}
                {filteredCourses.length <= 1
                  ? t("catalogueClient.formationSingulier")
                  : t("catalogueClient.formationsCount")}
              </span>
            </div>
          )}

          {/* Barre de recherche & filtres secondaires */}
          {courses.length > 0 && (
            <section
              aria-label={t("catalogueClient.titre")}
              className="rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 min-w-0"
            >
              <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-sm">
                <Search
                  className="w-4 h-4 text-slate-600 dark:text-zinc-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("mesFormations.rechercher")}
                  aria-label={t("mesFormations.rechercher")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white placeholder:text-slate-600 dark:placeholder:text-zinc-400 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-light"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
                {levels.length > 0 && (
                  <select
                    value={selectedLevel}
                    onChange={(e) =>
                      setSelectedLevel(e.target.value as CourseLevel | "all")
                    }
                    aria-label={t("catalogue.filtreNiveau")}
                    className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-light cursor-pointer"
                  >
                    <option value="all">{t("catalogueClient.tousNiveaux")}</option>
                    {levels.map((level) => (
                      <option key={level} value={level}>
                        {t(`catalogue.niveaux.${level}`)}
                      </option>
                    ))}
                  </select>
                )}

                {languages.length > 0 && (
                  <select
                    value={selectedLanguage}
                    onChange={(e) =>
                      setSelectedLanguage(e.target.value as CourseLanguage | "all")
                    }
                    aria-label={t("catalogue.filtreLangue")}
                    className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-light cursor-pointer"
                  >
                    <option value="all">{t("catalogueClient.toutesLangues")}</option>
                    {languages.map((language) => (
                      <option key={language} value={language}>
                        {t(`catalogue.langues.${language}`)}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={sortOption}
                  onChange={(e) =>
                    setSortOption(e.target.value as CatalogSortOption)
                  }
                  aria-label={t("catalogue.triLabel")}
                  className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-light cursor-pointer"
                >
                  <option value="default">{t("catalogue.triDefaut")}</option>
                  <option value="price-asc">{t("catalogue.triPrixCroissant")}</option>
                  <option value="duration-desc">{t("catalogue.triDureeDesc")}</option>
                  <option value="lessons-desc">{t("catalogue.triLeconsDesc")}</option>
                </select>

                <div
                  className="inline-flex items-center p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] self-start sm:self-auto shrink-0"
                  role="group"
                  aria-label={`${t("catalogue.vueGrille")} / ${t("catalogue.vueListe")}`}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-pressed={viewMode === "grid"}
                    aria-label={t("catalogue.vueGrille")}
                    title={t("catalogue.vueGrille")}
                    className={`min-h-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                      viewMode === "grid"
                        ? "bg-[#0B0D12] text-white dark:bg-[#FF5B22]"
                        : "text-slate-600 dark:text-ice-white/70 hover:text-ice-white"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden 2xl:inline">{t("catalogue.vueGrille")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-pressed={viewMode === "list"}
                    aria-label={t("catalogue.vueListe")}
                    title={t("catalogue.vueListe")}
                    className={`min-h-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                      viewMode === "list"
                        ? "bg-[#0B0D12] text-white dark:bg-[#FF5B22]"
                        : "text-slate-600 dark:text-ice-white/70 hover:text-ice-white"
                    }`}
                  >
                    <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden 2xl:inline">{t("catalogue.vueListe")}</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Grille des formations */}
          {courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-10 sm:p-14 rounded-3xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)]">
              <div className="w-14 h-14 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center mb-5 text-brand-light">
                <PortalSymbol size={32} className="opacity-85" />
              </div>
              <h2 className="font-display font-semibold text-lg sm:text-xl text-ice-white mb-2">
                {t("catalogue.vide")}
              </h2>
              <p className="font-sans text-sm text-slate-700 dark:text-zinc-300 max-w-md leading-relaxed">
                {t("catalogue.videDescription")}
              </p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="p-8 sm:p-10 text-center rounded-3xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-4">
              <p className="font-display font-semibold text-lg text-ice-white">
                {t("catalogue.aucunResultat")}
              </p>
              <p className="font-sans text-sm text-slate-700 dark:text-zinc-300 max-w-md mx-auto">
                {t("catalogue.aucunResultatDescription")}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans text-sm font-semibold inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t("catalogue.reinitialiserFiltres")}</span>
                </button>
              )}
            </div>
          ) : (
            <div
              className={
                viewMode === "list"
                  ? "flex flex-col gap-5"
                  : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              }
            >
              {filteredCourses.map((course) => {
                const owned = isCourseOwnedByStudent(
                  course.id,
                  ownedCourseIds,
                  isAdmin
                );
                const enrolledSpecifically = ownedCourseIds.has(course.id);
                const detailHref = localize(`/catalogue/${course.slug}`);
                const playerHref = localize(`/mes-formations/${course.slug}`);
                const durationText = formatDuration(course.durationMinutes);
                const levelLabel = course.level
                  ? t(`catalogue.niveaux.${course.level}`)
                  : "";
                const courseLanguageLabel = course.language
                  ? t(`catalogue.coursEnLangue.${course.language}`)
                  : "";
                const modulesCount = Array.isArray(course.syllabus)
                  ? course.syllabus.length
                  : 0;
                const excerpt = extractCourseExcerpt(
                  course.shortDescription,
                  course.description,
                  viewMode === "list" ? 200 : 125
                );
                const isList = viewMode === "list";
                const formattedHTG = formatMonCashAmountHTG(course.priceHTG);
                const hasPayablePrice =
                  typeof course.priceHTG === "number" &&
                  Number.isFinite(course.priceHTG) &&
                  course.priceHTG > 0;
                const hasUSD =
                  typeof course.priceUSD === "number" &&
                  Number.isFinite(course.priceUSD) &&
                  course.priceUSD > 0;

                return (
                  <article
                    key={course.id}
                    className={`group min-w-0 flex flex-col ${
                      isList ? "md:flex-row md:items-stretch" : ""
                    } rounded-3xl bg-white dark:bg-[#141720] border border-[var(--border-subtle)] hover:border-[#FF5B22]/50 shadow-[var(--card-shadow)] transition-all duration-200 overflow-hidden`}
                  >
                    <Link
                      href={detailHref}
                      tabIndex={-1}
                      aria-hidden="true"
                      className={`relative aspect-video overflow-hidden bg-[var(--surface-well)] block shrink-0 ${
                        isList
                          ? "w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]"
                          : "w-full border-b border-[var(--border-subtle)]"
                      }`}
                    >
                      {course.coverUrl ? (
                        <Image
                          src={course.coverUrl}
                          alt={course.title}
                          fill
                          sizes={
                            isList
                              ? "(max-width: 768px) 100vw, 320px"
                              : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          }
                          referrerPolicy="no-referrer"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-[var(--surface-well)]">
                          <div
                            className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-75"
                            style={{
                              background:
                                "radial-gradient(circle at 80% 20%, var(--brand-glow) 0%, var(--brand-glow-soft) 45%, transparent 72%)",
                            }}
                            aria-hidden="true"
                          />
                          <PortalSymbol
                            size={48}
                            className="relative z-10 opacity-90 transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}

                      {durationText && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B0D12]/85 text-white font-mono text-[10px] font-semibold uppercase tracking-wider backdrop-blur-xs tabular-nums">
                          <Clock className="w-3 h-3 text-[#FF5B22]" aria-hidden="true" />
                          <span>{durationText}</span>
                        </span>
                      )}
                    </Link>

                    <div
                      className={`flex-1 min-w-0 p-5 flex flex-col justify-between gap-4 ${
                        isList ? "lg:flex-row lg:items-center lg:gap-7" : ""
                      }`}
                    >
                      <div className="space-y-2.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 font-mono text-[11px] text-slate-600 dark:text-zinc-300 tabular-nums">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 uppercase tracking-wider">
                            {levelLabel && (
                              <span className="text-[#FF5B22] font-semibold">
                                {levelLabel}
                              </span>
                            )}
                            {levelLabel && courseLanguageLabel && (
                              <span aria-hidden="true">·</span>
                            )}
                            {courseLanguageLabel && (
                              <span className="normal-case tracking-normal">
                                {courseLanguageLabel}
                              </span>
                            )}
                          </div>
                          {owned && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap shrink-0">
                              <CheckCircle2
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {isAdmin && !enrolledSpecifically
                                  ? t("catalogueClient.statutAccesAdmin")
                                  : t("catalogueClient.statutAccesActif")}
                              </span>
                            </span>
                          )}
                        </div>

                        <h3 className="font-display font-bold text-lg text-ice-white group-hover:text-[#FF5B22] transition-colors line-clamp-2 leading-snug break-words">
                          <Link
                            href={detailHref}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] rounded"
                          >
                            {course.title}
                          </Link>
                        </h3>

                        {excerpt && (
                          <p
                            className={`font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed ${
                              isList ? "line-clamp-3" : "line-clamp-2"
                            }`}
                          >
                            {excerpt}
                          </p>
                        )}

                        {(modulesCount > 0 || course.lessonsCount > 0) && (
                          <div className="pt-0.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
                            {modulesCount > 0 && (
                              <span className="inline-flex items-center gap-1.5">
                                <BookOpen
                                  className="w-3.5 h-3.5 text-[#FF5B22] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  {modulesCount}{" "}
                                  {modulesCount > 1
                                    ? t("catalogue.modules")
                                    : t("catalogue.moduleSingulier")}
                                </span>
                              </span>
                            )}
                            {course.lessonsCount > 0 && (
                              <span className="inline-flex items-center gap-1.5">
                                <PlayCircle
                                  className="w-3.5 h-3.5 text-[#FF5B22] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  {course.lessonsCount}{" "}
                                  {course.lessonsCount > 1
                                    ? t("catalogue.lecons")
                                    : t("catalogue.leconSingulier")}
                                </span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Bloc tarification & paiement style MAE School */}
                      <div
                        className={`space-y-3 min-w-0 ${
                          isList ? "lg:min-w-[270px] shrink-0" : "pt-1"
                        }`}
                      >
                        {owned ? (
                          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 min-w-0 pt-3 border-t border-[var(--border-subtle)]">
                            <Link
                              href={playerHref}
                              className="flex-1 min-w-0 min-h-[46px] px-4 py-2.5 rounded-full bg-[#0B0D12] hover:bg-[#1a1e29] dark:bg-[#FF5B22] dark:hover:bg-[#e64d17] text-white font-sans font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
                            >
                              <PlayCircle
                                className="w-4 h-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {t("catalogueClient.boutonContinuerCours")}
                              </span>
                            </Link>
                            <Link
                              href={detailHref}
                              className="min-h-[46px] px-4 py-2.5 rounded-full bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white font-sans font-medium text-xs sm:text-sm inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] shrink-0"
                            >
                              {t("catalogueClient.boutonProgramme")}
                            </Link>
                          </div>
                        ) : (
                          <>
                            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
                              <div className="bg-[#0B0D12] px-3.5 py-2.5 flex items-baseline justify-between gap-2">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                                  {t("paiement.totalAPayer")}
                                </span>
                                <span className="font-display font-bold text-base sm:text-lg text-white tabular-nums whitespace-nowrap">
                                  {formattedHTG || t("catalogue.prixBientot")}
                                </span>
                              </div>

                              <div className="bg-slate-50/90 dark:bg-[#0F1219] divide-y divide-slate-200/80 dark:divide-white/10 px-3.5 text-xs">
                                <div className="py-2 flex items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-zinc-200">
                                    <PaymentBrandLogo method="moncash" size="sm" />
                                    <span>{t("paiement.moncashTitre")}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{t("paiement.statutDisponible")}</span>
                                  </span>
                                </div>

                                <div className="py-2 flex items-center justify-between gap-2 opacity-80">
                                  <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-zinc-300">
                                    <PaymentBrandLogo method="natcash" size="sm" />
                                    <span>{t("paiement.natcashTitre")}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{t("paiement.statutAvenir")}</span>
                                  </span>
                                </div>

                                {hasUSD && (
                                  <div className="py-2 flex items-center justify-between gap-2 text-slate-600 dark:text-zinc-400">
                                    <span>{t("paiement.equivalentUsd")}</span>
                                    <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                                      ${Math.round(course.priceUSD!)} USD
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {hasPayablePrice ? (
                              <div className="space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPaymentModalCourse(course)}
                                  className="w-full min-h-[48px] pl-5 pr-2 py-1.5 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans font-bold text-sm flex items-center justify-between gap-3 shadow-[0_12px_24px_-10px_rgba(255,91,34,0.65)] transition-all duration-200 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] focus-visible:ring-offset-2"
                                >
                                  <span className="truncate">
                                    {t("paiement.choisirPaiement")}
                                  </span>
                                  <span
                                    className="w-8 h-8 rounded-full bg-white text-[#FF5B22] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                  >
                                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                                  </span>
                                </button>
                                <div className="text-center">
                                  <Link
                                    href={detailHref}
                                    className="inline-flex items-center gap-1 py-1 font-sans text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-[#FF5B22] dark:hover:text-[#FF5B22] transition-colors"
                                  >
                                    <span>{t("catalogueClient.boutonProgramme")}</span>
                                  </Link>
                                </div>
                              </div>
                            ) : (
                              <Link
                                href={detailHref}
                                className="w-full min-h-[46px] px-4 py-2.5 rounded-full bg-[#0B0D12] hover:bg-[#1a1e29] dark:bg-white/10 dark:hover:bg-white/15 text-white font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
                              >
                                <span>{t("catalogueClient.boutonProgramme")}</span>
                                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                              </Link>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <CoursePaymentModal
        course={paymentModalCourse}
        onClose={() => setPaymentModalCourse(null)}
      />
    </StudentShell>
  );
}
