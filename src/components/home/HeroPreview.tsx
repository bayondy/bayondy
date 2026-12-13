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
      className="group animate-hero-4 rounded-2xl bg-white/[0.04] border border-white/12 p-3 sm:p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-3"
    >
      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#0A0D14] ring-1 ring-inset ring-white/10">
        <Image
          src={heroStudioImage}
          alt={t("seo.ogAlt")}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 44vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />

        <div
          className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/72 via-45% to-[#07090E]/15 pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-between gap-3 font-mono text-xs sm:text-[13px] font-semibold">
                <span className="text-[#FF8457] tabular-nums">
                  {activeStage.num} · {activeStage.pillarTitle}
                </span>
                <span className="text-zinc-200 tabular-nums">
                  {activeStage.duration}
                </span>
              </div>

              <p className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                {activeStage.lessonTitle}
              </p>

              <p className="text-sm text-zinc-200/95 font-sans leading-relaxed line-clamp-2">
                {activeStage.pillarDesc}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div
        role="group"
        aria-label={t("hero.studio.etiquette")}
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-black/35 border border-white/10"
      >
        {stages.map((stage, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isActive}
              className={`min-h-[42px] px-2.5 py-2 rounded-lg font-sans text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] ${
                isActive
                  ? "bg-white text-[#0B0D12] font-semibold shadow-xs"
                  : "text-zinc-300 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <span
                className={`font-mono text-xs tabular-nums shrink-0 ${
                  isActive ? "text-[#C93004] font-bold" : "text-zinc-400"
                }`}
              >
                {stage.num}
              </span>
              <span className="truncate">{stage.pillarTitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default HeroPreview;
