"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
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

  const modulesCount = Array.isArray(course.syllabus) ? course.syllabus.length : 0;
  const hasLessonsCount =
    typeof course.lessonsCount === "number" && course.lessonsCount > 0;

  const excerpt = extractCourseExcerpt(
    course.shortDescription,
    course.description,
    layout === "list" ? 210 : 135
  );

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
      } rounded-3xl bg-white dark:bg-[#141720] border border-[var(--border-subtle)] hover:border-[#FF5B22]/50 shadow-[var(--card-shadow)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden`}
    >
      <Link
        href={courseHref}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden shrink-0 ${
          isList
            ? "md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]"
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
          imageClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          className={isList ? "md:h-full" : ""}
          accent="ion"
          symbolSize={56}
        />
      </Link>

      <div
        className={`flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 ${
          isList ? "lg:flex-row lg:items-center lg:gap-8" : ""
        }`}
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          {kickerParts.length > 0 && (
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
              {kickerParts.map((part, idx) => (
                <React.Fragment key={`${part}-${idx}`}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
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

          <h3 className="font-display font-bold text-lg sm:text-[1.2rem] text-ice-white group-hover:text-[#FF5B22] transition-colors tracking-[-0.02em] line-clamp-2 leading-snug">
            <Link
              href={courseHref}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] rounded-md"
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

          {(modulesCount > 0 || hasLessonsCount || durationText) && (
            <div className="pt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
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
              {hasLessonsCount && (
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
              {durationText && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock
                    className="w-3.5 h-3.5 text-[#FF5B22] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{durationText}</span>
                </span>
              )}
            </div>
          )}
        </div>

        <div
          className={`space-y-3 min-w-0 ${
            isList ? "lg:min-w-[270px] shrink-0" : "pt-1"
          }`}
        >
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
            <div className="bg-[#0B0D12] px-3.5 py-2.5 flex items-baseline justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                {t("paiement.totalAPayer")}
              </span>
              <span className="font-display font-bold text-base sm:text-lg text-white tabular-nums whitespace-nowrap">
                {displayPrice}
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

              {hasUSD && formattedHTG && (
                <div className="py-2 flex items-center justify-between gap-2 text-slate-600 dark:text-zinc-400">
                  <span>{t("paiement.equivalentUsd")}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                    ${Math.round(course.priceUSD!)} USD
                  </span>
                </div>
              )}
            </div>
          </div>

          <Link
            href={courseHref}
            className="w-full min-h-[48px] pl-5 pr-2 py-1.5 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans font-bold text-sm flex items-center justify-between gap-3 shadow-[0_12px_24px_-10px_rgba(255,91,34,0.65)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
            aria-label={`${t("catalogue.gadeFormasyon")} — ${course.title}`}
          >
            <span>{t("catalogue.gadeFormasyon")}</span>
            <span
              className="w-8 h-8 rounded-full bg-white text-[#FF5B22] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
