"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function FeaturesBentoGrid() {
  const { t } = useI18n();

  const pillars = [
    {
      num: "01",
      title: t("fonctionnalites.creole.titre"),
      description: t("fonctionnalites.creole.description"),
    },
    {
      num: "02",
      title: t("fonctionnalites.mobile.titre"),
      description: t("fonctionnalites.mobile.description"),
    },
    {
      num: "03",
      title: t("fonctionnalites.paiement.titre"),
      description: t("fonctionnalites.paiement.description"),
    },
    {
      num: "04",
      title: t("fonctionnalites.acces.titre"),
      description: t("fonctionnalites.acces.description"),
    },
  ];

  return (
    <div className="border-y border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
      {pillars.map((pillar, idx) => (
        <article
          key={pillar.num}
          className={`py-6 sm:py-8 sm:px-6 first:sm:pl-0 last:lg:pr-0 ${
            idx >= 2
              ? "sm:border-t lg:border-t-0 border-[var(--border-subtle)]"
              : ""
          } ${idx === 2 ? "sm:pl-0 lg:pl-6" : ""}`}
        >
          <span className="block font-mono text-xs font-semibold tabular-nums text-[var(--home-orange-light)]">
            {pillar.num}
          </span>
          <h3 className="mt-3 font-display font-semibold text-lg text-ice-white tracking-tight">
            {pillar.title}
          </h3>
          <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
            {pillar.description}
          </p>
        </article>
      ))}
    </div>
  );
}

export default FeaturesBentoGrid;
