"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import heroStudioImage from "@/assets/images/hero_bayondy_academy_1796722039712.jpg";

interface HeroStage {
  id: number;
  num: string;
  pillarTitle: string;
  pillarDesc: string;
  lessonTitle: string;
  duration: string;
}

export function HeroPreview() {
  const { t } = useI18n();

  const stages: HeroStage[] = [
    {
      id: 0,
      num: t("etapes.aprann.numero"),
      pillarTitle: t("etapes.aprann.titre"),
      pillarDesc: t("etapes.aprann.description"),
      lessonTitle: t("hero.apercu.lecon1").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon1Duree"),
    },
    {
      id: 1,
      num: t("etapes.kreye.numero"),
      pillarTitle: t("etapes.kreye.titre"),
      pillarDesc: t("etapes.kreye.description"),
      lessonTitle: t("hero.apercu.lecon2").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon2Duree"),
    },
    {
      id: 2,
      num: t("etapes.avanse.numero"),
      pillarTitle: t("etapes.avanse.titre"),
      pillarDesc: t("etapes.avanse.description"),
      lessonTitle: t("hero.apercu.lecon3").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon3Duree"),
    },
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const activeStage = stages[activeIdx];

  return (
    <div
      data-testid="hero-studio-showcase"
      className="group animate-hero-4 rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--deep-navy)] shadow-[0_20px_50px_-28px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] transition-shadow duration-300"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#12151C]">
        <Image
          src={heroStudioImage}
          alt={t("seo.ogAlt")}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />

        <div
          className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#090A0E]/92 via-[#090A0E]/48 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between gap-3 font-mono text-[11px] font-semibold">
                <span className="text-[#FF8C61] tabular-nums">
                  {activeStage.num} · {activeStage.pillarTitle}
                </span>
                <span className="text-zinc-200 tabular-nums">
                  {activeStage.duration}
                </span>
              </div>

              <p className="mt-1 font-display font-semibold text-base sm:text-lg text-white leading-snug">
                {activeStage.lessonTitle}
              </p>

              <p className="mt-1 text-xs sm:text-[13px] text-zinc-200/90 font-sans line-clamp-1">
                {activeStage.pillarDesc}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div
        role="group"
        aria-label={t("hero.studio.etiquette")}
        className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--deep-navy)]"
      >
        {stages.map((stage, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isActive}
              className={`relative min-h-[54px] px-3 py-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--home-orange-light)] ${
                isActive
                  ? "bg-[var(--surface-well)] text-ice-white"
                  : "text-slate-600 dark:text-zinc-400 hover:bg-[var(--surface-well)]/50 hover:text-ice-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="hero-stage-top-bar"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 top-0 h-[2px] bg-[var(--home-orange)]"
                  aria-hidden="true"
                />
              )}
              <span
                className={`block font-mono text-[10px] font-semibold tabular-nums ${
                  isActive
                    ? "text-[var(--home-orange-light)]"
                    : "text-slate-500 dark:text-zinc-500"
                }`}
              >
                {stage.num}
              </span>
              <span className="block font-display font-semibold text-xs sm:text-sm truncate mt-0.5">
                {stage.pillarTitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default HeroPreview;
