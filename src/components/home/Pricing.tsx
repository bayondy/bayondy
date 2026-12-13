import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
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
            <div className="lg:col-span-6 space-y-7">
              <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {checkoutSteps.map((step) => (
                  <div
                    key={step.num}
                    className="py-4.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold text-[var(--home-orange-light)] tabular-nums">
                        {step.num}
                      </span>
                      <span className="font-sans text-base sm:text-lg font-medium text-ice-white">
                        {step.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  href={localizePath("/inscription", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(255,91,34,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap shrink-0"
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
                  className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-base font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("hero.cta", lang)}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[var(--deep-navy)] border border-[var(--border-subtle)] shadow-[var(--card-shadow)] divide-y divide-[var(--border-subtle)] overflow-hidden">
              <div className="px-5 sm:px-6 py-4 bg-[var(--surface-well)]/60 flex items-center justify-between gap-3">
                <span className="font-mono text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300">
                  {t("tarifs.moyensTitre", lang)}
                </span>
                <span className="font-mono text-xs sm:text-sm font-semibold text-[var(--home-orange-light)]">
                  HTG · USD
                </span>
              </div>

              <div className="p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 hover:bg-[var(--surface-well)]/35 transition-colors">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PaymentBrandLogo method="moncash" size="md" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-lg text-ice-white">
                      {t("paiement.moncashTitre", lang)}
                    </p>
                    <p className="font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-snug mt-0.5">
                      {t("paiement.moncashDesc", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-mono text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap pt-0.5 sm:pt-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutDisponible", lang)}</span>
                </span>
              </div>

              <div className="p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 opacity-90">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PaymentBrandLogo method="natcash" size="md" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-lg text-ice-white">
                      {t("paiement.natcashTitre", lang)}
                    </p>
                    <p className="font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-snug mt-0.5">
                      {t("paiement.natcashDesc", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-400 shrink-0 whitespace-nowrap pt-0.5 sm:pt-0">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutAvenir", lang)}</span>
                </span>
              </div>

              <div className="px-5 sm:px-6 py-4 bg-[var(--surface-well)]/40">
                <p className="font-sans text-sm text-slate-700 dark:text-zinc-300">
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
