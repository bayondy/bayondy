"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicCourse } from "@/types/firestore";
import { formatMonCashAmountHTG } from "@/lib/moncash/buttonDisplay";
import { CoverImage } from "@/components/ui/CoverImage";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseCardProps {
  course: PublicCourse;
  layout?: "grid" | "list";
}

export function CourseCard({ course, layout = "grid" }: CourseCardProps) {
  const { t, localize } = useI18n();
  const courseHref = localize(`/formations/${course.slug}`);
  const levelLabel = course.level ? t(`catalogue.niveaux.${course.level}`) : "";
  const courseLanguageLabel = course.language
    ? t(`catalogue.coursEnLangue.${course.language}`)
    : "";

  const metaTag =
    levelLabel || courseLanguageLabel || t("catalogue.badge");

  const formattedHTG = formatMonCashAmountHTG(course.priceHTG);
  const hasUSD =
    typeof course.priceUSD === "number" &&
    Number.isFinite(course.priceUSD) &&
    course.priceUSD > 0;
  const priceBadge =
    formattedHTG || (hasUSD ? `$${Math.round(course.priceUSD!)}` : "Free");

  const isList = layout === "list";

  return (
    <Link
      href={courseHref}
      aria-label={`${course.title}, ${metaTag}, ${priceBadge}.`}
      className={`group relative rounded-xl border border-[#e7e2da] bg-white p-2.5 shadow-nudge transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#914bf1] hover:shadow-nudge-brand focus-visible:border-[#914bf1] focus-visible:shadow-nudge-brand focus-visible:outline-none ${
        isList ? "block sm:flex sm:items-center sm:gap-5" : "flex h-full flex-col"
      }`}
    >
      {/* 4 Signature Corner Anchors appearing on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <span
          className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
          style={{ left: -5, top: -5, width: 8, height: 8 }}
        />
        <span
          className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
          style={{ right: -5, top: -5, width: 8, height: 8 }}
        />
        <span
          className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
          style={{ left: -5, bottom: -5, width: 8, height: 8 }}
        />
        <span
          className="absolute z-10 rounded-[2px] border-[1.5px] border-[#914bf1] bg-white"
          style={{ right: -5, bottom: -5, width: 8, height: 8 }}
        />
      </span>

      <div
        className={`relative aspect-video overflow-hidden rounded-lg border border-[#e7e2da] bg-[#141414] shrink-0 ${
          isList ? "sm:w-72" : "w-full"
        }`}
      >
        <CoverImage
          src={course.coverUrl}
          alt={course.coverUrl ? `${course.title}` : ""}
          sizes={
            isList
              ? "(max-width: 640px) 100vw, 288px"
              : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          }
          className="h-full w-full"
          imageClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          accent="brand"
          symbolSize={48}
        />
      </div>

      <div
        className={`flex items-center justify-between gap-3 px-1.5 pb-1 pt-3.5 ${
          isList ? "flex-1 sm:py-2" : "mt-auto"
        }`}
      >
        <div className="min-w-0">
          <h3 className="truncate font-heading text-lg font-medium leading-tight tracking-[-0.01em] text-[#141414]">
            {course.title}
          </h3>
          <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.14em] text-[#88827a] truncate">
            {metaTag}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md border border-[#914bf1]/20 bg-[#f3ecfe] px-2 py-0.5 text-xs font-medium text-[#914bf1] whitespace-nowrap">
            {priceBadge}
          </span>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e7e2da] bg-[#faf8f5] text-[#5f5b55] transition-colors group-hover:border-[#141414] group-hover:bg-[#141414] group-hover:text-white"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
