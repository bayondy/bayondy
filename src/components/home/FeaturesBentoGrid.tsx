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
    <RevealStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {pillars.map(({ num, title, description, Icon }) => (
        <RevealItem key={num}>
          <article className="group h-full rounded-2xl bg-deep-navy border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] hover:-translate-y-0.5 p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm font-semibold tabular-nums text-[var(--home-orange-light)]">
                {num}
              </span>
              <span
                className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-200 group-hover:text-[var(--home-orange-light)] group-hover:border-[var(--home-orange)]/40 flex items-center justify-center transition-colors duration-200"
                aria-hidden="true"
              >
                <Icon className="w-5 h-5" strokeWidth={1.85} />
              </span>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display font-bold text-xl text-ice-white tracking-[-0.02em] leading-snug group-hover:text-[var(--home-orange-light)] transition-colors">
                {title}
              </h3>
              <p className="text-base text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                {description}
              </p>
            </div>
          </article>
        </RevealItem>
      ))}
    </RevealStagger>
  );
}

export default FeaturesBentoGrid;
