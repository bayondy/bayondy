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
      className="group animate-hero-4 rounded-2xl bg-[#111520] border border-white/12 overflow-hidden shadow-[0_24px_54px_-22px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      {/* Visuel studio pleine largeur */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0D14]">
        <Image
          src={heroStudioImage}
          alt={t("seo.ogAlt")}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 44vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />

        <div
          className="absolute inset-0 bg-gradient-to-t from-[#111520] via-[#090B10]/55 via-42% to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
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
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Pied de carte sobre : description + sélecteur */}
      <div className="p-3.5 sm:p-5 pt-2.5 space-y-3 sm:space-y-4 border-t border-white/10 bg-[#111520]">
        <AnimatePresence mode="wait">
          <motion.p
            key={activeStage.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="text-[13px] sm:text-sm text-zinc-300 font-sans leading-relaxed line-clamp-2 min-h-[38px] sm:min-h-[42px]"
          >
            {activeStage.pillarDesc}
          </motion.p>
        </AnimatePresence>

        <div
          role="group"
          aria-label={t("hero.studio.etiquette")}
          className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/[0.05] border border-white/10"
        >
          {stages.map((stage, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-pressed={isActive}
                className={`min-h-[38px] sm:min-h-[40px] px-1.5 sm:px-2.5 py-1.5 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] ${
                  isActive
                    ? "bg-white text-[#0B0D12] font-semibold shadow-xs"
                    : "text-zinc-300 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <span
                  className={`font-mono text-[11px] sm:text-xs tabular-nums shrink-0 ${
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
    </div>
  );
}

export default HeroPreview;
