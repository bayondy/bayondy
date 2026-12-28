"use client";

import React from "react";
import type { PublicPreviewLesson } from "@/types/firestore";
import { CoverImage } from "@/components/ui/CoverImage";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CoursePreviewPlayerProps {
  courseTitle: string;
  coverUrl: string | null;
  previewLessons?: PublicPreviewLesson[];
}

export function CoursePreviewPlayer({
  courseTitle,
  coverUrl,
}: CoursePreviewPlayerProps) {
  const { t } = useI18n();

  return (
    <CoverImage
      src={coverUrl}
      alt={`${t("catalogue.couvertureAlt")} ${courseTitle}`}
      priority
      sizes="(max-width: 1024px) 100vw, 800px"
      className="rounded-xl border-2 border-[#141414] bg-[#ebe5da] shadow-[6px_6px_0_#914bf1]"
      accent="brand"
      symbolSize={72}
      showBrandCaption
    />
  );
}
