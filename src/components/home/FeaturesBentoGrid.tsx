"use client";

import React from "react";
import { Languages, Smartphone, Wallet, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { RevealItem, RevealStagger } from "@/components/ui/Reveal";

export function FeaturesBentoGrid() {
  const { t } = useI18n();

  const pillars = [
    {
      num: "01",
      title: t("fonctionnalites.creole.titre"),
      description: t("fonctionnalites.creole.description"),
      Icon: Languages,
    },
    {
      num: "02",
      title: t("fonctionnalites.mobile.titre"),
      description: t("fonctionnalites.mobile.description"),
      Icon: Smartphone,
    },
    {
      num: "03",
      title: t("fonctionnalites.paiement.titre"),
      description: t("fonctionnalites.paiement.description"),
      Icon: Wallet,
    },
    {
      num: "04",
      title: t("fonctionnalites.acces.titre"),
      description: t("fonctionnalites.acces.description"),
      Icon: Zap,
    },
  ];

  return (
    <RevealStagger className="border-y border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
      {pillars.map(({ num, title, description, Icon }, idx) => (
        <RevealItem
          key={num}
          className={
            idx >= 2
              ? "sm:border-t lg:border-t-0 border-[var(--border-subtle)]"
              : ""
          }
        >
          <article
            className={`group h-full py-6 sm:py-8 sm:px-6 transition-colors duration-200 hover:bg-[var(--surface-glass)]/55 ${
              idx === 0 ? "sm:pl-0" : ""
            } ${idx === 2 ? "sm:pl-0 lg:pl-6" : ""} ${
              idx === 3 ? "lg:pr-0" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--home-orange-light)]">
                {num}
              </span>
              <span
                className="w-8 h-8 rounded-lg bg-[var(--deep-navy)] border border-[var(--border-subtle)] text-slate-600 dark:text-zinc-300 group-hover:text-[var(--home-orange-light)] group-hover:border-[var(--home-orange)]/40 flex items-center justify-center transition-all duration-200 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                <Icon className="w-4 h-4" strokeWidth={1.9} />
              </span>
            </div>

            <h3 className="mt-5 font-display font-semibold text-lg text-ice-white tracking-[-0.02em] group-hover:text-[var(--home-orange-light)] transition-colors">
              {title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
              {description}
            </p>
          </article>
        </RevealItem>
      ))}
    </RevealStagger>
  );
}

export default FeaturesBentoGrid;
