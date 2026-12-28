"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
  TrendingUp,
} from "lucide-react";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { StudentShell } from "@/components/student/StudentShell";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { EyebrowTag } from "@/components/templyo/EyebrowTag";
import {
  getAllCoursesForAdmin,
  getCourseByIdForStudent,
  getCourseLessons,
  getMyEnrollments,
  type LessonWithId,
} from "@/lib/learning/queries";
import { mergeAdminCoursesWithEnrollments } from "@/lib/learning/access";
import {
  clearLocalProgressFallback,
  getBrowserLocalStorage,
  hasUnsyncedFallbackLessons,
  mergeProgressWithFallback,
  readLocalProgressFallback,
} from "@/lib/learning/progress";
import type { StudentCourseFilter, StudentCourseItem } from "@/lib/learning/stats";
import {
  buildCourseProgressBreakdown,
  computeProgressionSummary,
  filterProgressionBreakdowns,
  type CourseProgressBreakdown,
} from "@/lib/learning/progression";
import { formatDuration } from "@/lib/courses/format";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function ProgressionClient() {
  const { t, localize } = useI18n();
  const { user, loading: authLoading, isAdmin } = useRequireAuth();

  const [breakdowns, setBreakdowns] = useState<CourseProgressBreakdown[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StudentCourseFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchProgressionData = useCallback(async (uid: string, admin: boolean) => {
    const [enrollments, adminCourses] = await Promise.all([
      getMyEnrollments(uid),
      admin ? getAllCoursesForAdmin().catch(() => []) : Promise.resolve([]),
    ]);

    const storage = getBrowserLocalStorage();
    const applyLocalFallback = (rawItems: StudentCourseItem[]) =>
      rawItems.map((item) => {
        const fallback = readLocalProgressFallback(storage, uid, item.course.id);
        if (!fallback) return item;
        if (!hasUnsyncedFallbackLessons(item.enrollment.progress, fallback)) {
          clearLocalProgressFallback(storage, uid, item.course.id);
          return item;
        }
        return {
          ...item,
          enrollment: {
            ...item.enrollment,
            progress: mergeProgressWithFallback(item.enrollment.progress, fallback),
          },
        };
      });

    let rawItems: StudentCourseItem[];
    if (admin && adminCourses.length > 0) {
      rawItems = applyLocalFallback(
        mergeAdminCoursesWithEnrollments(adminCourses, enrollments, uid)
      );
    } else {
      const loaded: StudentCourseItem[] = [];
      for (const enr of enrollments) {
        try {
          const course = await getCourseByIdForStudent(enr.courseId);
          if (course) {
            loaded.push({ enrollment: enr, course });
          }
        } catch {
          // Cours inaccessible ou supprimé — ignoré sans bloquer le reste
        }
      }
      rawItems = applyLocalFallback(loaded);
    }

    const lessonsPerCourse = await Promise.all(
      rawItems.map((item) =>
        getCourseLessons(item.course.id).catch(() => [] as LessonWithId[])
      )
    );

    return rawItems.map((item, idx) =>
      buildCourseProgressBreakdown(item, lessonsPerCourse[idx] ?? [])
    );
  }, []);

  useEffect(() => {
    if (authLoading || !user?.uid) return;
    let cancelled = false;

    fetchProgressionData(user.uid, isAdmin)
      .then((loaded) => {
        if (!cancelled) {
          setBreakdowns(loaded);
          setDataLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(t("progressionPage.erreurChargement"));
          setDataLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.uid, isAdmin, fetchProgressionData, t]);

  const handleRetry = () => {
    if (!user?.uid) return;
    setDataLoading(true);
    setError(null);
    fetchProgressionData(user.uid, isAdmin)
      .then((loaded) => {
        setBreakdowns(loaded);
        setDataLoading(false);
      })
      .catch(() => {
        setError(t("progressionPage.erreurChargement"));
        setDataLoading(false);
      });
  };

  const summary = useMemo(
    () => computeProgressionSummary(breakdowns),
    [breakdowns]
  );

  const filteredBreakdowns = useMemo(
    () => filterProgressionBreakdowns(breakdowns, filter, searchQuery),
    [breakdowns, filter, searchQuery]
  );

  const ringCircumference = 226.19; // 2 * pi * 36
  const masteredFormatted =
    formatDuration(summary.totalMasteredMinutes) || "0 min";
  const totalMinutesFormatted =
    formatDuration(summary.totalCourseMinutes) || "0 min";

  const resumeHref = summary.resumeItem
    ? summary.resumeItem.nextLesson
      ? localize(
          `/mes-formations/${summary.resumeItem.item.course.slug}?lesson=${encodeURIComponent(
            summary.resumeItem.nextLesson.id
          )}`
        )
      : localize(`/mes-formations/${summary.resumeItem.item.course.slug}`)
    : localize("/catalogue");

  return (
    <StudentShell
      pageTitle={t("progressionPage.titre")}
      pageSubtitle={t("mesFormations.navApprendre")}
    >
      {authLoading || dataLoading ? (
        <div className="space-y-8 animate-pulse" aria-hidden="true">
          <div className="h-60 rounded-xl bg-[#141414] border border-[#141414]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 rounded-xl bg-white border border-[#e7e2da]"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[460px] rounded-xl bg-white border border-[#e7e2da]"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-xl bg-white border border-red-200 shadow-nudge my-8 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mb-4">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-sans text-sm text-[#5f5b55] mb-6">
            {error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-white hover:border-[#141414] border border-[#d5cfc5] text-[#141414] font-sans text-sm font-medium shadow-nudge-ink inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t("progressionPage.reessayer")}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8 sm:space-y-10">
          {/* Dark Grid-on-Ink Hero Banner */}
          <section className="relative overflow-hidden rounded-xl grid-on-ink border border-[#141414] shadow-[6px_6px_0_#914bf1] text-white px-6 py-7 sm:px-9 sm:py-9">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              <div className="space-y-5 max-w-2xl min-w-0">
                <div className="inline-flex items-center gap-3">
                  <span className="w-6 h-px bg-[#914bf1]" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#c4a0fa]">
                    {t("progressionPage.badge")}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h1 className="font-heading font-medium text-3xl sm:text-4xl lg:text-[2.75rem] tracking-[-0.025em] leading-[1.06] text-white text-balance">
                    <span>{t("progressionPage.heroLigne1")} </span>
                    <span className="text-[#c4a0fa]">
                      {t("progressionPage.heroLigne2")}
                    </span>
                  </h1>
                  <p className="font-sans text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
                    {t("progressionPage.sousTitre")}
                  </p>
                </div>

                {breakdowns.length > 0 && (
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/[0.06] border border-white/15 max-w-full"
                    role="group"
                    aria-label={t("progressionPage.titre")}
                  >
                    {(
                      [
                        {
                          key: "all",
                          label: t("progressionPage.filtreToutes"),
                          count: summary.totalCourses,
                        },
                        {
                          key: "active",
                          label: t("progressionPage.filtreEnCours"),
                          count: summary.activeCoursesCount,
                        },
                        {
                          key: "completed",
                          label: t("progressionPage.filtreTerminees"),
                          count: summary.completedCoursesCount,
                        },
                      ] as Array<{
                        key: StudentCourseFilter;
                        label: string;
                        count: number;
                      }>
                    ).map((tab) => {
                      const active = filter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setFilter(tab.key)}
                          aria-pressed={active}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-md font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] ${
                            active
                              ? "bg-white text-[#141414] font-semibold"
                              : "text-white/75 hover:text-white hover:bg-white/[0.08]"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              active ? "text-[#141414]/65" : "text-white/50"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {breakdowns.length > 0 && (
                <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-5 rounded-xl bg-white/[0.05] border border-white/15 p-5 lg:min-w-[260px]">
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                      <svg
                        className="w-20 h-20 -rotate-90"
                        viewBox="0 0 80 80"
                        aria-hidden="true"
                      >
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="none"
                          stroke="#914bf1"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={
                            ringCircumference -
                            (ringCircumference * summary.globalPercent) / 100
                          }
                        />
                      </svg>
                      <span className="absolute font-heading font-semibold text-lg text-white tabular-nums">
                        {summary.globalPercent}%
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60 block">
                        {t("progressionPage.kpiProgression")}
                      </span>
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        {summary.totalCompletedLessons} /{" "}
                        {summary.totalCourseLessons}
                      </p>
                      <p className="font-sans text-xs text-white/60">
                        {t("mesFormations.leconsCompletees")}
                      </p>
                    </div>
                  </div>

                  {summary.resumeItem && (
                    <Link
                      href={resumeHref}
                      className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-white bg-white text-[#141414] font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] inline-flex items-center justify-center gap-2 transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap shrink-0"
                    >
                      <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t("progressionPage.reprendreCours")}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </section>

          {breakdowns.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-8 sm:p-14 rounded-xl bg-white border border-[#e7e2da] shadow-nudge">
              <div className="w-16 h-16 rounded-xl bg-[#f3ecfe] border border-[#914bf1]/25 flex items-center justify-center mb-5 text-[#914bf1]">
                <PortalSymbol size={34} className="opacity-85" />
              </div>
              <h2 className="font-heading font-medium text-xl sm:text-2xl tracking-[-0.02em] text-[#141414] mb-2">
                {t("progressionPage.videTitre")}
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#5f5b55] mb-7 max-w-md leading-relaxed">
                {t("progressionPage.videDescription")}
              </p>
              <Link
                href={localize("/catalogue")}
                className="min-h-[44px] px-6 py-2.5 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] inline-flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
              >
                <span>{t("progressionPage.videBouton")}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              {/* 01 — LEARNING SUMMARY */}
              <section className="space-y-5">
                <div className="space-y-2.5">
                  <EyebrowTag label={t("progressionPage.sectionSyntheseEyebrow")} />
                  <h2 className="font-heading font-medium text-2xl sm:text-3xl tracking-[-0.025em] leading-[1.1] text-balance">
                    <span className="text-[#141414]">
                      {t("progressionPage.sectionSyntheseTitre")}{" "}
                    </span>
                    <span className="text-[#88827a]">
                      {t("progressionPage.sectionSyntheseTitreMuted")}
                    </span>
                  </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                        {t("progressionPage.kpiProgression")}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-[#f3ecfe] border border-[#914bf1]/25 text-[#914bf1] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="space-y-2">
                      <span className="font-heading font-semibold text-3xl text-[#141414] tabular-nums block leading-none">
                        {summary.globalPercent}%
                      </span>
                      <div className="w-full h-2 rounded-sm bg-[#ebe5da] overflow-hidden">
                        <div
                          className="h-full bg-[#914bf1] transition-all duration-300"
                          style={{ width: `${summary.globalPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                        {t("progressionPage.kpiFormations")}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-heading font-semibold text-3xl text-[#141414] tabular-nums leading-none">
                          {summary.completedCoursesCount}
                        </span>
                        <span className="font-mono text-xs text-[#88827a] tabular-nums">
                          {t("progressionPage.surTotal")} {summary.totalCourses}
                        </span>
                      </div>
                      <span className="mt-2 font-mono text-xs text-[#5f5b55] tabular-nums block">
                        {summary.activeCoursesCount}{" "}
                        {t("progressionPage.filtreEnCours").toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                        {t("progressionPage.kpiModules")}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-[#faf8f5] border border-[#e7e2da] text-[#141414] flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-heading font-semibold text-3xl text-[#141414] tabular-nums leading-none">
                          {summary.completedModulesCount}
                        </span>
                        <span className="font-mono text-xs text-[#88827a] tabular-nums">
                          / {summary.totalModulesCount}
                        </span>
                      </div>
                      <span className="mt-2 font-mono text-xs text-[#5f5b55] tabular-nums block">
                        {summary.totalCompletedLessons} /{" "}
                        {summary.totalCourseLessons}{" "}
                        {t("mesFormations.leconsCompletees")}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#88827a]">
                        {t("progressionPage.kpiTemps")}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-[#f3ecfe] border border-[#914bf1]/25 text-[#914bf1] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <span className="font-heading font-semibold text-2xl sm:text-3xl text-[#141414] tabular-nums block leading-none">
                        {masteredFormatted}
                      </span>
                      <span className="mt-2 font-mono text-xs text-[#5f5b55] tabular-nums block">
                        {t("progressionPage.surTotal")} {totalMinutesFormatted}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* 02 — COURSE BY COURSE BREAKDOWN CARDS */}
              <section className="space-y-5">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-2.5">
                    <EyebrowTag label={t("progressionPage.sectionCoursEyebrow")} />
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h2 className="font-heading font-medium text-2xl sm:text-3xl tracking-[-0.025em] leading-[1.1] text-balance">
                        <span className="text-[#141414]">
                          {t("progressionPage.sectionCoursTitre")}{" "}
                        </span>
                        <span className="text-[#88827a]">
                          {t("progressionPage.sectionCoursTitreMuted")}
                        </span>
                      </h2>
                      <span className="font-mono text-xs text-[#88827a] tabular-nums">
                        {filteredBreakdowns.length}{" "}
                        {filteredBreakdowns.length === 1
                          ? t("progressionPage.formationSingulier")
                          : t("progressionPage.formationsCount")}
                      </span>
                    </div>
                  </div>

                  <div className="relative w-full md:w-72">
                    <Search
                      className="w-4 h-4 text-[#88827a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t("progressionPage.rechercher")}
                      aria-label={t("progressionPage.rechercher")}
                      className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg bg-white border border-[#e7e2da] shadow-nudge text-[#141414] placeholder:text-[#88827a] font-sans text-sm focus:border-[#914bf1] focus:outline-none focus:ring-2 focus:ring-[#914bf1]/20"
                    />
                  </div>
                </div>

                {filteredBreakdowns.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-white border border-[#e7e2da] shadow-nudge space-y-4">
                    <p className="font-sans text-sm text-[#5f5b55]">
                      {t("progressionPage.aucunFiltre")}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter("all");
                        setSearchQuery("");
                      }}
                      className="min-h-[42px] px-5 py-2 rounded-lg border border-[#d5cfc5] bg-white hover:border-[#141414] shadow-nudge-ink text-[#141414] font-sans text-xs font-medium inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t("progressionPage.reinitialiserFiltres")}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredBreakdowns.map((entry) => {
                      const { course, enrollment } = entry.item;
                      const durationLabel = formatDuration(entry.totalMinutes);
                      const levelKey = `catalogue.niveaux.${course.level}`;
                      const visibleModules = entry.modules.slice(0, 3);
                      const hiddenModulesCount = Math.max(
                        0,
                        entry.modules.length - visibleModules.length
                      );

                      const actionHref = entry.nextLesson
                        ? localize(
                            `/mes-formations/${course.slug}?lesson=${encodeURIComponent(
                              entry.nextLesson.id
                            )}`
                          )
                        : localize(`/mes-formations/${course.slug}`);

                      const actionLabel = entry.isCompleted
                        ? t("progressionPage.revoirFormation")
                        : entry.completedCount === 0
                        ? t("progressionPage.demarrerFormation")
                        : t("progressionPage.continuerFormation");

                      return (
                        <article
                          key={enrollment.id}
                          className="group relative flex flex-col rounded-xl bg-white border border-[#e7e2da] hover:border-[#914bf1] p-2.5 shadow-nudge hover:-translate-y-0.5 hover:shadow-nudge-brand transition-[border-color,box-shadow,transform] duration-200 overflow-visible"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                          >
                            <span className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white" style={{ left: -5, top: -5, width: 8, height: 8 }} />
                            <span className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white" style={{ right: -5, top: -5, width: 8, height: 8 }} />
                            <span className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white" style={{ left: -5, bottom: -5, width: 8, height: 8 }} />
                            <span className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white" style={{ right: -5, bottom: -5, width: 8, height: 8 }} />
                          </span>
                          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#ebe5da] border border-[#e7e2da]">
                            {course.coverUrl ? (
                              <>
                                <Image
                                  src={course.coverUrl}
                                  alt=""
                                  fill
                                  referrerPolicy="no-referrer"
                                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                  aria-hidden="true"
                                  className="object-cover scale-110 blur-xl opacity-30 pointer-events-none select-none"
                                />
                                <Image
                                  src={course.coverUrl}
                                  alt={course.title}
                                  fill
                                  referrerPolicy="no-referrer"
                                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                  className="relative z-10 object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                                />
                              </>
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center bg-[#141414]">
                                <PortalSymbol
                                  size={46}
                                  className="relative z-10 opacity-90 transition-transform duration-500 group-hover:scale-110"
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 px-2 pt-4 pb-1.5 flex flex-col justify-between gap-5">
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 font-mono text-[11px] text-[#88827a] flex-wrap">
                                  <span className="uppercase tracking-[0.14em] text-[#914bf1] font-medium">
                                    {t(levelKey)}
                                  </span>
                                  {durationLabel && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="tabular-nums">
                                        {durationLabel}
                                      </span>
                                    </>
                                  )}
                                  {entry.isCompleted && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                        <CheckCircle2
                                          className="w-3.5 h-3.5 shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>{t("mesFormations.terminee")}</span>
                                      </span>
                                    </>
                                  )}
                                </div>

                                <h3 className="font-heading font-medium text-lg tracking-[-0.01em] text-[#141414] group-hover:text-[#914bf1] transition-colors line-clamp-2 leading-snug">
                                  {course.title}
                                </h3>

                                {course.shortDescription && (
                                  <p className="font-sans text-xs sm:text-sm text-[#5f5b55] line-clamp-2 leading-relaxed">
                                    {course.shortDescription}
                                  </p>
                                )}
                              </div>

                              {visibleModules.length > 0 && (
                                <div className="space-y-2.5 pt-3 border-t border-[#e7e2da]">
                                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-[#88827a]">
                                    {t("progressionPage.apercuModules")}
                                  </p>
                                  <ul className="space-y-2">
                                    {visibleModules.map((mod, modIdx) => (
                                      <li
                                        key={`${course.id}-mod-${modIdx}`}
                                        className="flex items-center justify-between gap-2.5 text-xs sm:text-[13px]"
                                      >
                                        <span className="inline-flex items-center gap-2 min-w-0">
                                          {mod.isCompleted ? (
                                            <CheckCircle2
                                              className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                                              aria-hidden="true"
                                            />
                                          ) : (
                                            <Circle
                                              className={`w-3.5 h-3.5 shrink-0 ${
                                                mod.completedLessons > 0
                                                  ? "text-[#914bf1]"
                                                  : "text-[#d5cfc5]"
                                              }`}
                                              aria-hidden="true"
                                            />
                                          )}
                                          <span
                                            className={`truncate ${
                                              mod.isCompleted
                                                ? "text-[#141414] font-medium"
                                                : "text-[#5f5b55]"
                                            }`}
                                          >
                                            {mod.title}
                                          </span>
                                        </span>
                                        <span className="font-mono text-[11px] text-[#88827a] tabular-nums shrink-0">
                                          {mod.completedLessons}/
                                          {mod.totalLessons}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                  {hiddenModulesCount > 0 && (
                                    <p className="font-mono text-[11px] text-[#88827a] tabular-nums">
                                      + {hiddenModulesCount}{" "}
                                      {t("progressionPage.autresModules")}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Dark contrast summary card embedded inside each card */}
                            <div className="space-y-3">
                              <div className="rounded-lg bg-[#141414] border border-[#141414] p-4 text-white space-y-3">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/60">
                                    {t("progressionPage.avancementActuel")}
                                  </span>
                                  <span className="font-heading font-semibold text-2xl text-white tabular-nums leading-none">
                                    {entry.percent}%
                                  </span>
                                </div>

                                <div className="w-full h-1.5 rounded-sm bg-white/15 overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${
                                      entry.isCompleted
                                        ? "bg-emerald-500"
                                        : "bg-[#914bf1]"
                                    }`}
                                    style={{ width: `${entry.percent}%` }}
                                  />
                                </div>

                                <div className="divide-y divide-white/10 text-xs">
                                  <div className="py-2 first:pt-0 flex items-center justify-between gap-3">
                                    <span className="text-white/60">
                                      {t("progressionPage.leconsValidees")}
                                    </span>
                                    <span className="font-mono font-semibold text-white tabular-nums">
                                      {entry.completedCount} / {entry.totalCount}
                                    </span>
                                  </div>
                                  <div className="py-2 flex items-center justify-between gap-3">
                                    <span className="text-white/60">
                                      {t("progressionPage.modulesCompletes")}
                                    </span>
                                    <span className="font-mono font-semibold text-white tabular-nums">
                                      {entry.completedModulesCount} /{" "}
                                      {entry.totalModulesCount}
                                    </span>
                                  </div>
                                  <div className="pt-2 flex items-center justify-between gap-3">
                                    <span className="text-white/60 shrink-0">
                                      {entry.isCompleted
                                        ? t("progressionPage.statutLabel")
                                        : t("progressionPage.prochaineLecon")}
                                    </span>
                                    <span className="font-sans font-medium text-white truncate text-right">
                                      {entry.isCompleted
                                        ? t("progressionPage.formationTerminee")
                                        : entry.nextLessonTitle || "—"}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <Link
                                href={actionHref}
                                className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] flex items-center justify-center gap-2 transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap"
                              >
                                <span>{actionLabel}</span>
                                <ArrowRight
                                  className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0"
                                  aria-hidden="true"
                                />
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 03 — QUICK RESUME QUEUE */}
              {summary.nextLessonsQueue.length > 0 && (
                <section className="space-y-5">
                  <div className="space-y-2.5">
                    <EyebrowTag label={t("progressionPage.sectionProchainesEyebrow")} />
                    <h2 className="font-heading font-medium text-2xl sm:text-3xl tracking-[-0.025em] leading-[1.1] text-balance">
                      <span className="text-[#141414]">
                        {t("progressionPage.sectionProchainesTitre")}{" "}
                      </span>
                      <span className="text-[#88827a]">
                        {t("progressionPage.sectionProchainesTitreMuted")}
                      </span>
                    </h2>
                  </div>

                  <div className="rounded-xl bg-white border border-[#e7e2da] shadow-nudge overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm font-sans min-w-[600px]">
                        <thead>
                          <tr className="border-b border-[#e7e2da] bg-[#faf8f5]">
                            <th className="text-left px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                              {t("progressionPage.colFormation")}
                            </th>
                            <th className="text-left px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                              {t("progressionPage.colModule")}
                            </th>
                            <th className="text-left px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                              {t("progressionPage.colLecon")}
                            </th>
                            <th className="text-left px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                              {t("progressionPage.colDuree")}
                            </th>
                            <th className="text-right px-5 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#88827a]">
                              <span className="sr-only">
                                {t("progressionPage.ouvrirLecon")}
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e7e2da]">
                          {summary.nextLessonsQueue.map((entry) => {
                            const { course } = entry.item;
                            const targetHref = entry.nextLesson
                              ? localize(
                                  `/mes-formations/${course.slug}?lesson=${encodeURIComponent(
                                    entry.nextLesson.id
                                  )}`
                                )
                              : localize(`/mes-formations/${course.slug}`);
                            const lessonDur = entry.nextLesson
                              ? formatDuration(entry.nextLesson.durationMinutes)
                              : "";

                            return (
                              <tr
                                key={`queue-${course.id}`}
                                className="hover:bg-[#faf8f5] transition-colors"
                              >
                                <td className="px-5 py-3.5 font-heading font-medium text-[#141414] max-w-[220px] truncate">
                                  <span className="inline-flex items-center gap-2 min-w-0">
                                    <BookOpen
                                      className="w-4 h-4 text-[#914bf1] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">
                                      {course.title}
                                    </span>
                                  </span>
                                </td>
                                <td className="px-5 py-3.5 text-[#5f5b55] max-w-[180px] truncate">
                                  {entry.nextLesson?.moduleTitle || "—"}
                                </td>
                                <td className="px-5 py-3.5 font-medium text-[#141414] max-w-[260px] truncate">
                                  {entry.nextLessonTitle || "—"}
                                </td>
                                <td className="px-5 py-3.5 font-mono text-xs text-[#88827a] tabular-nums whitespace-nowrap">
                                  {lessonDur || "—"}
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <Link
                                    href={targetHref}
                                    className="min-h-[36px] px-4 py-1.5 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans text-xs font-medium shadow-[2px_2px_0_#914bf1] inline-flex items-center gap-1.5 transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[3px_3px_0_#914bf1] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
                                  >
                                    <span>
                                      {t("progressionPage.ouvrirLecon")}
                                    </span>
                                    <ArrowRight
                                      className="w-3.5 h-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </StudentShell>
  );
}
