"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, BookOpen, Check, Clock, Globe, Layers, PlayCircle, RefreshCw, ShieldCheck, Smartphone, Video } from "lucide-react";
import type { PublicCourse } from "@/types/firestore";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { StudentShell } from "@/components/student/StudentShell";
import { CourseDescription } from "@/components/course/CourseDescription";
import { CoursePreviewPlayer } from "@/components/course/CoursePreviewPlayer";
import { PriceTag } from "@/components/course/PriceTag";
import { EnrollButton } from "@/components/course/EnrollButton";
import { Syllabus } from "@/components/course/Syllabus";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { formatDuration } from "@/lib/courses/format";
import { getPublishedCourseBySlugClient } from "@/lib/learning/queries";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface StudentCourseDetailClientProps {
  slug: string;
  initialCourse: PublicCourse | null;
}

export function StudentCourseDetailClient({
  slug,
  initialCourse,
}: StudentCourseDetailClientProps) {
  const { lang, t, localize } = useI18n();
  const { user, loading: authLoading, isAdmin } = useRequireAuth();

  const [course, setCourse] = useState<PublicCourse | null>(initialCourse);
  const [resolvingClient, setResolvingClient] = useState(!initialCourse);

  useEffect(() => {
    if (authLoading || !user?.uid) return;
    if (initialCourse) {
      return;
    }

    let cancelled = false;
    getPublishedCourseBySlugClient(slug, isAdmin)
      .then((found) => {
        if (!cancelled) {
          setCourse(found);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCourse(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setResolvingClient(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.uid, slug, isAdmin, initialCourse]);

  const isLoading = authLoading || resolvingClient;
  const durationText = course ? formatDuration(course.durationMinutes) : "";
  const levelKey = course ? `catalogue.niveaux.${course.level}` : "";
  const languageKey = course ? `catalogue.langues.${course.language}` : "";
  const courseLanguageKey = course
    ? `catalogue.coursEnLangue.${course.language}`
    : "";

  return (
    <StudentShell
      pageTitle={course?.title || t("catalogueClient.titre")}
      pageSubtitle={t("catalogue.badge")}
    >
      {isLoading ? (
        <div className="space-y-6" aria-hidden="true">
          <div className="h-5 w-44 rounded studio-shimmer" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="h-9 w-3/4 rounded-xl studio-shimmer" />
              <div className="aspect-video w-full rounded-2xl bg-deep-navy border border-[var(--border-subtle)] studio-shimmer" />
              <div className="h-44 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] studio-shimmer" />
            </div>
            <div className="lg:col-span-4 h-72 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] studio-shimmer" />
          </div>
        </div>
      ) : !course ? (
        <div className="flex flex-col items-center justify-center text-center p-10 sm:p-14 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] my-8 max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center mb-5 text-brand-light">
            <PortalSymbol size={32} className="opacity-85" />
          </div>
          <h1 className="font-display font-bold text-2xl text-ice-white mb-2">
            {t("catalogueClient.introuvable")}
          </h1>
          <p className="font-sans text-sm text-slate-700 dark:text-ice-white/70 mb-7 max-w-md leading-relaxed">
            {t("catalogueClient.introuvableDescription")}
          </p>
          <Link
            href={localize("/catalogue")}
            className="min-h-[42px] px-5 py-2 rounded-lg border border-[#141414] bg-[#141414] text-white font-sans font-medium text-sm shadow-[3px_3px_0_#914bf1] hover:-translate-y-px hover:shadow-[4px_4px_0_#914bf1] inline-flex items-center gap-2 transition-[transform,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("catalogueClient.retourCatalogueClient")}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <Link
              href={localize("/catalogue")}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-700 dark:text-zinc-300 hover:text-brand-light transition-colors min-h-[44px] py-1 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("catalogueClient.retourCatalogueClient")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Bloc 1 (haut gauche) : En-tête + Couverture */}
            <div className="lg:col-span-8 lg:col-start-1 min-w-0 space-y-5 sm:space-y-7">
              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-xs uppercase tracking-wider text-slate-700 dark:text-zinc-300 tabular-nums">
                  <span className="text-brand-light font-semibold">
                    {t(levelKey)}
                  </span>
                  <span className="text-slate-500 dark:text-zinc-400" aria-hidden="true">·</span>
                  <span className="text-ice-white font-semibold normal-case tracking-normal">
                    {t(courseLanguageKey)}
                  </span>
                  {durationText && (
                    <>
                      <span className="text-slate-500 dark:text-zinc-400" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                        <Clock
                          className="w-3.5 h-3.5 text-brand-light"
                          aria-hidden="true"
                        />
                        <span>{durationText}</span>
                      </span>
                    </>
                  )}
                  {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                    <>
                      <span className="text-slate-500 dark:text-zinc-400" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                        <BookOpen
                          className="w-3.5 h-3.5 text-brand-light"
                          aria-hidden="true"
                        />
                        <span>
                          {course.syllabus.length}{" "}
                          {course.syllabus.length > 1
                            ? t("catalogue.modules")
                            : t("catalogue.moduleSingulier")}
                        </span>
                      </span>
                    </>
                  )}
                  {course.lessonsCount > 0 && (
                    <>
                      <span className="text-slate-500 dark:text-zinc-400" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                        <PlayCircle
                          className="w-3.5 h-3.5 text-brand-light"
                          aria-hidden="true"
                        />
                        <span>
                          {course.lessonsCount}{" "}
                          {course.lessonsCount > 1
                            ? t("catalogue.lecons")
                            : t("catalogue.leconSingulier")}
                        </span>
                      </span>
                    </>
                  )}
                </div>

                <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-ice-white leading-tight text-balance break-words">
                  {course.title}
                </h1>

                {course.shortDescription && (
                  <p className="font-sans text-base sm:text-lg text-slate-700 dark:text-zinc-200 leading-relaxed">
                    {course.shortDescription}
                  </p>
                )}
              </div>

              <CoursePreviewPlayer
                courseTitle={course.title}
                coverUrl={course.coverUrl}
              />
            </div>

            {/* Bloc 2 (sur mobile juste sous la couverture, sur desktop sidebar sticky droite) */}
            <aside className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-3 min-w-0 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-4 sm:p-6 space-y-4">
                <div className="space-y-2 pb-3.5 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-zinc-300 uppercase tracking-[0.14em]">
                      {t("catalogue.prixLabel")}
                    </span>
                    <span className="font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      {t("fonctionnalites.acces.titre")}
                    </span>
                  </div>

                  <PriceTag
                    priceUSD={course.priceUSD}
                    priceHTG={course.priceHTG}
                    size="lg"
                    lang={lang}
                  />
                </div>

                <EnrollButton
                  courseId={course.id}
                  courseSlug={course.slug}
                  courseTitle={course.title}
                  priceUSD={course.priceUSD}
                  priceHTG={course.priceHTG}
                  redirectBasePath="/catalogue"
                />

                <ul className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-1 gap-2">
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0">
                    <Check
                      className="w-3.5 h-3.5 text-brand-light shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className="truncate sm:whitespace-normal">
                      {t("catalogue.langueDuCours")} : {t(languageKey)}
                    </span>
                  </li>
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0">
                    <Check
                      className="w-3.5 h-3.5 text-brand-light shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{t("catalogue.atoutMobile")}</span>
                  </li>
                  <li className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 min-w-0 min-[420px]:col-span-2 lg:col-span-1">
                    <Check
                      className="w-3.5 h-3.5 text-brand-light shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{t("catalogue.atoutRythme")}</span>
                  </li>
                </ul>

                <div className="pt-3 border-t border-[var(--border-faint)] flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300">
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("catalogueClient.paiementDirectInfo")}</span>
                </div>
              </div>
            </aside>

            {/* Bloc 3 (bas gauche) : Ruban specs + Ce que vous obtenez + Description + Syllabus */}
            <div className="lg:col-span-8 lg:col-start-1 min-w-0 space-y-6 sm:space-y-7">
              <section
                aria-label={t("catalogue.specsBadge")}
                className="rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden"
              >
                <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-light">
                    {t("catalogue.specsBadge")}
                  </p>
                  {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                    <a
                      href="#programme"
                      className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:text-brand-light whitespace-nowrap shrink-0 transition-colors"
                    >
                      <span>{t("catalogue.decouvrirProgramme")}</span>
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border-subtle)]">
                  <div className="bg-deep-navy p-3.5 sm:p-4 space-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                      <Layers className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("catalogue.niveau")}</span>
                    </span>
                    <p className="font-display font-semibold text-sm text-ice-white">
                      {t(levelKey)}
                    </p>
                  </div>

                  <div className="bg-deep-navy p-3.5 sm:p-4 space-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                      <Globe className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("catalogue.langue")}</span>
                    </span>
                    <p className="font-display font-semibold text-sm text-ice-white">
                      {t(languageKey)}
                    </p>
                  </div>

                  <div className="bg-deep-navy p-3.5 sm:p-4 space-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                      <Clock className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("catalogue.dureeLabel")}</span>
                    </span>
                    <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                      {durationText || "—"}
                    </p>
                  </div>

                  <div className="bg-deep-navy p-3.5 sm:p-4 space-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                      <BookOpen className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("catalogue.structureLabel")}</span>
                    </span>
                    <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                      {course.lessonsCount > 0
                        ? `${course.lessonsCount} ${
                            course.lessonsCount > 1
                              ? t("catalogue.lecons")
                              : t("catalogue.leconSingulier")
                          }`
                        : Array.isArray(course.syllabus) && course.syllabus.length > 0
                          ? `${course.syllabus.length} ${
                              course.syllabus.length > 1
                                ? t("catalogue.modules")
                                : t("catalogue.moduleSingulier")
                            }`
                          : "—"}
                    </p>
                  </div>
                </div>
              </section>

              <section
                aria-label={t("catalogue.ceQueVousObtenez")}
                className="grid grid-cols-1 sm:grid-cols-12 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden"
              >
                <div className="sm:col-span-5 surface-contrast relative p-4 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden">
                  <div
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-45"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(145, 75, 241,0.28) 0%, transparent 72%)",
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative z-10 space-y-1.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a870f6]">
                      {t("catalogue.parcoursFormat")}
                    </p>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-[#F4F6FA] leading-snug">
                      {t("catalogue.ceQueVousObtenez")}
                    </h2>
                  </div>

                  <div className="relative z-10 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Video
                        className="w-4 h-4 text-[#a870f6] shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-sans text-[13px] sm:text-sm font-semibold text-[#F4F6FA] leading-snug">
                        {t("catalogue.inclus1")}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#a870f6] tabular-nums shrink-0">
                      01
                    </span>
                  </div>
                </div>

                <ul className="sm:col-span-7 grid grid-cols-2 gap-px bg-[var(--border-subtle)]">
                  <li className="bg-deep-navy p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Smartphone
                        className="w-4 h-4 text-brand-light shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                        02
                      </span>
                    </div>
                    <span className="font-sans text-[13px] sm:text-sm font-medium text-ice-white leading-snug break-words">
                      {t("catalogue.inclus2")}
                    </span>
                  </li>

                  <li className="bg-deep-navy p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <RefreshCw
                        className="w-4 h-4 text-brand-light shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                        03
                      </span>
                    </div>
                    <span className="font-sans text-[13px] sm:text-sm font-medium text-ice-white leading-snug break-words">
                      {t("catalogue.inclus3")}
                    </span>
                  </li>

                  <li className="col-span-2 bg-[var(--surface-well)]/75 p-4 sm:px-5 sm:py-4 flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck
                        className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="font-sans text-[13px] sm:text-sm font-semibold text-ice-white leading-snug">
                        {t("catalogue.inclus4")}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-brand-light tabular-nums shrink-0">
                      04
                    </span>
                  </li>
                </ul>
              </section>

              {course.description && (
                <section className="p-5 sm:p-6 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-4">
                  <h2 className="font-display font-semibold text-xl text-ice-white">
                    {t("catalogue.aPropos")}
                  </h2>
                  <CourseDescription description={course.description} />
                </section>
              )}

              <section id="programme" className="scroll-mt-24">
                <Syllabus syllabus={course.syllabus} lang={lang} />
              </section>
            </div>
          </div>
        </div>
      )}
    </StudentShell>
  );
}
