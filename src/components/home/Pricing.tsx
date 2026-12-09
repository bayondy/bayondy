import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MonCashMark } from "@/components/payment/MonCashPayButton";

export function Pricing({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const checkoutSteps = [
    { num: "01", label: t("paiement.etape1", lang) },
    { num: "02", label: t("paiement.etape2", lang) },
    { num: "03", label: t("paiement.etape3", lang) },
  ];

  return (
    <section className="w-full py-16 sm:py-24 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
        <Reveal>
          <SectionHeader
            index="03"
            eyebrow={`${t("tarifs.badge", lang)} · MonCash`}
            titlePrimary={t("tarifs.titrePrimary", lang)}
            titleMuted={t("tarifs.titreMuted", lang)}
            description={t("tarifs.description", lang)}
          />
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {checkoutSteps.map((step) => (
                  <div
                    key={step.num}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="font-mono text-xs font-semibold text-[var(--home-orange-light)] tabular-nums">
                        {step.num}
                      </span>
                      <span className="font-sans text-sm sm:text-base font-medium text-ice-white">
                        {step.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[0_8px_22px_-8px_var(--home-orange-glow)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
                >
                  <span>{t("final.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href={localizePath("/formations", lang)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("hero.cta", lang)}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] divide-y divide-[var(--border-subtle)] overflow-hidden">
              <div className="px-5 sm:px-6 py-3.5 bg-[var(--surface-well)]/60 flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-400">
                  {t("tarifs.moyensTitre", lang)}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)]">
                  HTG · USD
                </span>
              </div>

              <div className="p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-[var(--surface-well)]/35 transition-colors">
                <div className="flex items-center gap-3.5 min-w-0">
                  <MonCashMark size="sm" className="shrink-0" />
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-ice-white">
                      MonCash
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 truncate mt-0.5">
                      {t("fonctionnalites.acces.titre", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-semibold shrink-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutDisponible", lang)}</span>
                </span>
              </div>

              <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-600 dark:text-zinc-400 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-ice-white">
                      NatCash
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 truncate mt-0.5">
                      {t("bento.badgePaiement", lang)}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-400 shrink-0">
                  {t("tarifs.statutAvenir", lang)}
                </span>
              </div>

              <div className="px-5 sm:px-6 py-4 bg-[var(--surface-well)]/40">
                <p className="font-sans text-xs text-slate-700 dark:text-zinc-300">
                  {t("paiement.uniquePaiement", lang)} ·{" "}
                  {t("paiement.garantieSecurite", lang)}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Pricing;
