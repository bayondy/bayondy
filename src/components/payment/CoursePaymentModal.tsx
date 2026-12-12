"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Clock, PlayCircle, X } from "lucide-react";
import type { PublicCourse } from "@/types/firestore";
import { formatDuration } from "@/lib/courses/format";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { EnrollButton } from "@/components/course/EnrollButton";
import { PortalSymbol } from "@/components/ui/PortalSymbol";

interface CoursePaymentModalProps {
  course: PublicCourse | null;
  onClose: () => void;
}

export function CoursePaymentModal({
  course,
  onClose,
}: CoursePaymentModalProps) {
  const { t, localize } = useI18n();

  useEffect(() => {
    if (!course) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [course, onClose]);

  if (!course) {
    return null;
  }

  const durationText = formatDuration(course.durationMinutes);
  const modulesCount = Array.isArray(course.syllabus)
    ? course.syllabus.length
    : 0;
  const levelLabel = course.level
    ? t(`catalogue.niveaux.${course.level}`)
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#141720] border border-[var(--border-subtle)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête studio sombre */}
        <div className="relative overflow-hidden bg-[#0B0D12] text-white px-5 py-5 sm:px-6 sm:py-6 border-b border-white/10">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-40"
            style={{
              background:
                "radial-gradient(circle, rgba(255,91,34,0.45) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="relative w-16 h-11 rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0 flex items-center justify-center">
                {course.coverUrl ? (
                  <Image
                    src={course.coverUrl}
                    alt={course.title}
                    fill
                    sizes="64px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                ) : (
                  <PortalSymbol size={24} />
                )}
              </div>

              <div className="min-w-0 space-y-1">
                {levelLabel && (
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FF5B22]">
                    {levelLabel}
                  </p>
                )}
                <h2
                  id="payment-modal-title"
                  className="font-display font-bold text-base sm:text-lg text-white leading-snug"
                >
                  {course.title}
                </h2>
                {(modulesCount > 0 || course.lessonsCount > 0 || durationText) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-zinc-400 tabular-nums pt-0.5">
                    {modulesCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-[#FF5B22]" aria-hidden="true" />
                        <span>
                          {modulesCount}{" "}
                          {modulesCount > 1
                            ? t("catalogue.modules")
                            : t("catalogue.moduleSingulier")}
                        </span>
                      </span>
                    )}
                    {course.lessonsCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <PlayCircle className="w-3 h-3 text-[#FF5B22]" aria-hidden="true" />
                        <span>
                          {course.lessonsCount}{" "}
                          {course.lessonsCount > 1
                            ? t("catalogue.lecons")
                            : t("catalogue.leconSingulier")}
                        </span>
                      </span>
                    )}
                    {durationText && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#FF5B22]" aria-hidden="true" />
                        <span>{durationText}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t("paiement.fermerModal")}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="relative z-10 mt-3 font-sans text-xs text-zinc-300 leading-relaxed">
            {t("paiement.modalSousTitre")}
          </p>
        </div>

        {/* Sélecteur MonCash / NatCash (à venir) */}
        <div className="p-5 sm:p-6 space-y-4">
          <EnrollButton
            courseId={course.id}
            courseSlug={course.slug}
            courseTitle={course.title}
            priceUSD={course.priceUSD}
            priceHTG={course.priceHTG}
            redirectBasePath="/catalogue"
          />

          <div className="pt-2 flex items-center justify-center border-t border-[var(--border-faint)]">
            <Link
              href={localize(`/catalogue/${course.slug}`)}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 py-2 font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:text-[#FF5B22] dark:hover:text-[#FF5B22] transition-colors whitespace-nowrap"
            >
              <span>{t("paiement.voirProgrammeComplet")}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CoursePaymentModal;
