"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  PlayCircle,
} from "lucide-react";
import type { PublicCourse } from "@/types/firestore";
import { formatDuration } from "@/lib/courses/format";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { formatMonCashAmountHTG } from "@/lib/moncash/buttonDisplay";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
import { CoverImage } from "@/components/ui/CoverImage";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseCardProps {
  course: PublicCourse;
  layout?: "grid" | "list";
}

export function CourseCard({ course, layout = "grid" }: CourseCardProps) {
  const { t, localize } = useI18n();
  const courseHref = localize(`/formations/${course.slug}`);
  const durationText = formatDuration(course.durationMinutes);
  const levelLabel = course.level ? t(`catalogue.niveaux.${course.level}`) : "";
  const courseLanguageLabel = course.language
    ? t(`catalogue.coursEnLangue.${course.language}`)
    : "";

  const syllabusModules = Array.isArray(course.syllabus) ? course.syllabus : [];
  const modulesCount = syllabusModules.length;
  const hasLessonsCount =
    typeof course.lessonsCount === "number" && course.lessonsCount > 0;

  const excerpt = extractCourseExcerpt(
    course.shortDescription,
    course.description,
    layout === "list" ? 200 : 120
  );

  const previewModuleTitles = syllabusModules
    .map((m) => (m.title || "").trim())
    .filter(Boolean)
    .slice(0, 2);

  const kickerParts = [levelLabel, courseLanguageLabel].filter(Boolean);
  const isList = layout === "list";
  const formattedHTG = formatMonCashAmountHTG(course.priceHTG);
  const hasUSD =
    typeof course.priceUSD === "number" &&
    Number.isFinite(course.priceUSD) &&
    course.priceUSD > 0;
  const displayPrice =
    formattedHTG ||
    (hasUSD ? `$${Math.round(course.priceUSD!)} USD` : t("catalogue.prixBientot"));

  return (
    <article
      className={`group relative flex flex-col ${
        isList ? "md:flex-row md:items-stretch" : "h-full"
      } rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] hover:border-[#FF5B22]/55 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden`}
    >
      {/* Visuel de couverture dégagé */}
      <Link
        href={courseHref}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden shrink-0 bg-[var(--surface-well)] ${
          isList
            ? "md:w-72 lg:w-80 md:flex md:items-center border-b md:border-b-0 md:border-r border-[var(--border-subtle)]"
            : "border-b border-[var(--border-subtle)]"
        }`}
      >
        <CoverImage
          src={course.coverUrl}
          alt={course.coverUrl ? `${t("catalogue.couvertureAlt")} ${course.title}` : ""}
          sizes={
            isList
              ? "(max-width: 768px) 100vw, 320px"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          imageClassName="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          accent="ion"
          symbolSize={54}
        />
      </Link>

      {/* Corps éditorial + pied tarification */}
      <div
        className={`flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-5 ${
          isList ? "lg:flex-row lg:items-stretch lg:gap-7" : ""
        }`}
      >
        <div className="min-w-0 flex-1 flex flex-col justify-between gap-3.5">
          <div className="space-y-2.5 min-w-0">
            {kickerParts.length > 0 && (
              <p className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                {kickerParts.map((part, idx) => (
                  <React.Fragment key={`${part}-${idx}`}>
                    {idx > 0 && (
                      <span className="text-slate-400 dark:text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span
                      className={
                        idx === 0
                          ? "text-[#FF5B22] font-semibold"
                          : undefined
                      }
                    >
                      {part}
                    </span>
                  </React.Fragment>
                ))}
              </p>
            )}

            <h3 className="font-display font-bold text-lg sm:text-[1.25rem] text-ice-white group-hover:text-[var(--home-orange-light)] transition-colors tracking-[-0.02em] line-clamp-2 leading-snug text-balance">
              <Link
                href={courseHref}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md"
              >
                {course.title}
              </Link>
            </h3>

            {excerpt && (
              <p
                className={`text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed ${
                  isList ? "line-clamp-3" : "line-clamp-2"
                }`}
              >
                {excerpt}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            {isList && previewModuleTitles.length > 0 && (
              <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 truncate">
                <span className="font-semibold text-slate-500 dark:text-zinc-400 mr-2">
                  {t("catalogue.sectionProgrammeEyebrow")} :
                </span>
                {previewModuleTitles.join(" · ")}
                {modulesCount > 2 ? ` · +${modulesCount - 2}` : ""}
              </p>
            )}

            {(modulesCount > 0 || hasLessonsCount || durationText) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-xs font-medium text-slate-600 dark:text-zinc-400 tabular-nums">
                {modulesCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen
                      className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0"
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
                {hasLessonsCount && (
                  <span className="inline-flex items-center gap-1.5">
                    <PlayCircle
                      className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0"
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
                {durationText && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock
                      className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{durationText}</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Séparateur propre + Prix + Action */}
        <div
          className={`min-w-0 flex ${
            isList
              ? "flex-col justify-between gap-4 pt-4 border-t border-[var(--border-subtle)] lg:pt-0 lg:border-t-0 lg:border-l lg:pl-7 lg:w-64 shrink-0"
              : "flex-col gap-3.5 pt-4 border-t border-[var(--border-subtle)]"
          }`}
        >
          <div className="min-w-0 flex items-baseline justify-between gap-2.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums min-w-0">
              <span className="font-display font-extrabold text-lg sm:text-xl text-ice-white tracking-tight whitespace-nowrap">
                {displayPrice}
              </span>
              {hasUSD && formattedHTG && (
                <span className="font-sans text-xs font-medium text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                  ≈ ${Math.round(course.priceUSD!)} USD
                </span>
              )}
            </div>

            {formattedHTG && (
              <span className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-slate-600 dark:text-zinc-400 whitespace-nowrap shrink-0">
                <PaymentBrandLogo method="moncash" size="xs" />
                <PaymentBrandLogo method="natcash" size="xs" />
                <span className="sr-only">
                  {t("paiement.moncashTitre")} &amp; {t("paiement.natcashTitre")}
                </span>
              </span>
            )}
          </div>

          <Link
            href={courseHref}
            className="group/cta w-full inline-flex items-center justify-between gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF6B36] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans font-semibold text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] transition-all duration-200 active:scale-[0.985] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
            aria-label={`${t("catalogue.gadeFormasyon")} — ${course.title}`}
          >
            <span>{t("catalogue.gadeFormasyon")}</span>
            <ArrowRight
              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
