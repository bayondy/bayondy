"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function KineticMarquee() {
  const { t } = useI18n();

  const items = [
    t("marquee.item1"),
    t("marquee.item2"),
    t("marquee.item3"),
    t("marquee.item4"),
    t("marquee.item5"),
    t("marquee.item6"),
  ];

  const renderTrack = (copyPrefix: string) =>
    items.map((label, idx) => (
      <span
        key={`${copyPrefix}-${idx}`}
        className="inline-flex items-center gap-6 px-3 sm:px-5 font-display font-semibold text-base sm:text-lg tracking-tight text-slate-700 dark:text-zinc-300 whitespace-nowrap"
      >
        <span
          className="w-1.5 h-1.5 rotate-45 bg-[var(--home-orange)] shrink-0"
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
    ));

  return (
    <div
      className="marquee-wrapper w-full border-y border-[var(--border-subtle)] bg-[var(--surface-band)]/75 py-4 sm:py-5 overflow-hidden select-none"
      aria-label={t("marquee.ariaLabel")}
    >
      <div className="marquee-mask w-full overflow-hidden">
        <div className="animate-marquee-track">
          <div className="flex items-center shrink-0">{renderTrack("a")}</div>
          <div className="marquee-duplicate flex items-center shrink-0" aria-hidden="true">
            {renderTrack("b")}
          </div>
        </div>
      </div>
    </div>
  );
}

export default KineticMarquee;
