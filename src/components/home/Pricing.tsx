import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";

export function Pricing({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const checkoutSteps = [
    { num: "01", label: t("paiement.etape1", lang) },
    { num: "02", label: t("paiement.etape2", lang) },
    { num: "03", label: t("paiement.etape3", lang) },
  ];

  return (
    <section className="w-full py-16 sm:py-24 lg:py-28 bg-[var(--surface-band)] relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
        <Reveal>
          <SectionHeader
            index="03"
            eyebrow={`${t("tarifs.badge", lang)} · MonCash & NatCash`}
            titlePrimary={t("tarifs.titrePrimary", lang)}
            titleMuted={t("tarifs.titreMuted", lang)}
            description={t("tarifs.description", lang)}
          />
        </Reveal>

        <Reveal delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-5 sm:space-y-7">
              <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {checkoutSteps.map((step) => (
                  <div
                    key={step.num}
                    className="py-3.5 sm:py-4.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 sm:gap-4">
                      <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--home-orange-light)] tabular-nums">
                        {step.num}
                      </span>
                      <span className="font-sans text-[15px] sm:text-lg font-medium text-ice-white">
                        {step.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-5">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#914bf1] hover:bg-[#7432d4] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(145, 75, 241,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap shrink-0"
                >
                  <span>{t("final.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href={localizePath("/formations", lang)}
                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[44px] py-2 font-sans text-[15px] sm:text-base font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("hero.cta", lang)}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] divide-y divide-[var(--border-subtle)] overflow-hidden">
              <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--surface-well)]/60 flex items-center justify-between gap-3">
                <span className="font-mono text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300">
                  {t("tarifs.moyensTitre", lang)}
                </span>
                <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--home-orange-light)]">
                  HTG · USD
                </span>
              </div>

              <div className="p-4 sm:p-6 flex items-start sm:items-center justify-between gap-3 sm:gap-4 hover:bg-[var(--surface-well)]/35 transition-colors">
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <PaymentBrandLogo method="moncash" size="md" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base sm:text-lg text-ice-white">
                      {t("paiement.moncashTitre", lang)}
                    </p>
                    <p className="font-sans text-[13px] sm:text-base text-slate-600 dark:text-zinc-300 leading-snug mt-0.5">
                      {t("paiement.moncashDesc", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-mono text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap pt-0.5 sm:pt-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutDisponible", lang)}</span>
                </span>
              </div>

              <div className="p-4 sm:p-6 flex items-start sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                  <PaymentBrandLogo method="natcash" size="md" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base sm:text-lg text-ice-white">
                      {t("paiement.natcashTitre", lang)}
                    </p>
                    <p className="font-sans text-[13px] sm:text-base text-slate-600 dark:text-zinc-300 leading-snug mt-0.5">
                      {t("paiement.natcashDesc", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 whitespace-nowrap pt-0.5 sm:pt-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutDisponible", lang)}</span>
                </span>
              </div>

              <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--surface-well)]/40">
                <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300">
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
