import React from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { MonCashMark } from "@/components/payment/MonCashPayButton";

export function Pricing({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const highlights = [
    t("fonctionnalites.acces.titre", lang),
    t("fonctionnalites.revoir.titre", lang),
    t("fonctionnalites.mobile.titre", lang),
  ];

  return (
    <section className="w-full py-16 sm:py-28 bg-[var(--surface-band)] relative transition-colors duration-200">
      <div className="section-hairline absolute top-0 inset-x-0 h-px" aria-hidden="true" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Colonne gauche : Expression éditoriale ouverte directement sur le fond */}
            <div className="lg:col-span-6 text-left space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)]">
                <CreditCard
                  className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)]"
                  aria-hidden="true"
                />
                <span>{t("tarifs.badge", lang)}</span>
                <span aria-hidden="true">·</span>
                <span>{t("bento.badgeCreole", lang)}</span>
              </div>

              <div className="space-y-4">
                <h2 className="font-display font-bold text-3xl sm:text-5xl text-ice-white tracking-tight leading-[1.08] text-balance">
                  {t("tarifs.titre", lang)}
                </h2>

                <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-200 leading-relaxed font-sans max-w-xl">
                  {t("tarifs.description", lang)}
                </p>
              </div>

              <ul className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                {highlights.map((label) => (
                  <li
                    key={label}
                    className="flex items-center gap-2.5 text-sm font-medium text-ice-white"
                  >
                    <Check
                      className="w-4 h-4 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <Button
                  href={localizePath("/inscription", lang)}
                  variant="principal"
                  accent="orange"
                  className="pl-6 pr-2.5 py-2 w-full sm:w-auto justify-between sm:justify-center"
                >
                  <span>{t("final.cta", lang)}</span>
                  <span
                    className="w-7 h-7 rounded-full bg-[var(--home-orange-fg)] text-[var(--home-orange)] inline-flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
                  </span>
                </Button>

                <Button
                  href={localizePath("/formations", lang)}
                  variant="secondaire"
                  accent="orange"
                  className="px-6 py-2.5 w-full sm:w-auto"
                >
                  <span>{t("hero.cta", lang)}</span>
                </Button>
              </div>
            </div>

            {/* Colonne droite : Registre de paiement net à filets fins (un seul niveau d'élévation) */}
            <div className="lg:col-span-6 rounded-3xl surface-glass border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between gap-3 bg-[var(--surface-well)]/45 dark:bg-white/[0.02]">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-zinc-200">
                  {t("tarifs.moyensTitre", lang)}
                </span>
                <ShieldCheck
                  className="w-4 h-4 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>

              {/* MonCash — Disponible */}
              <div className="p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <MonCashMark
                    size="sm"
                    className="shadow-[0_4px_12px_-4px_rgba(214,0,42,0.4)] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-ice-white">
                      MonCash
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300 truncate mt-0.5">
                      {t("fonctionnalites.acces.titre", lang)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-semibold shrink-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("tarifs.statutDisponible", lang)}</span>
                </span>
              </div>

              {/* NatCash — À venir */}
              <div className="p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-ice-white">
                      NatCash
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300 truncate mt-0.5">
                      {t("bento.badgePaiement", lang)}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-400 shrink-0">
                  {t("tarifs.statutAvenir", lang)}
                </span>
              </div>

              {/* Garanties claires */}
              <div className="px-6 py-4 bg-[var(--surface-well)]/35 dark:bg-white/[0.015] space-y-1">
                <p className="font-sans text-xs sm:text-sm font-semibold text-ice-white">
                  {t("paiement.uniquePaiement", lang)}
                </p>
                <p className="font-sans text-xs text-slate-700 dark:text-zinc-300">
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
