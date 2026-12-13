"use client";

import React from "react";
import { CheckCircle2, Languages, Play, Smartphone, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  computeMilestoneProgressPct,
  computeProgressArcOffset,
  formatStreamClock,
} from "@/lib/home/featuresBento";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
import { RevealItem, RevealStagger } from "@/components/ui/Reveal";

const PROGRESS_RADIUS = 40;
const PROGRESS_CIRCUMFERENCE = Number(
  (2 * Math.PI * PROGRESS_RADIUS).toFixed(2)
);

export function FeaturesBentoGrid() {
  const { t } = useI18n();

  const lessonPreviewTitle = t("hero.apercu.lecon1").replace(/^\d+\.\s*/, "");
  const lessonMilestonePct = computeMilestoneProgressPct(1, 3);
  const fullArcOffset = computeProgressArcOffset(100, PROGRESS_CIRCUMFERENCE);
  const sampleClock = formatStreamClock(765);

  return (
    <RevealStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
      {/* 01 — Carte maîtresse contrastée : Leçons en créole */}
      <RevealItem className="md:col-span-2 lg:col-span-7">
        <article className="group relative h-full overflow-hidden rounded-3xl surface-contrast border border-black/10 dark:border-white/12 p-7 sm:p-8 flex flex-col justify-between gap-7">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 58% 58% at 92% 10%, rgba(255,91,34,0.16) 0%, rgba(255,91,34,0.04) 45%, transparent 72%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[#FF8457] tabular-nums">
              01 · {t("bento.badgeCreole")}
            </span>
            <Languages
              className="w-5 h-5 text-zinc-400 group-hover:text-[#FF8457] transition-colors shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 space-y-2.5 max-w-xl">
            <h3 className="font-display font-bold text-2xl sm:text-[1.75rem] text-white tracking-[-0.025em] leading-[1.15]">
              {t("fonctionnalites.creole.titre")}
            </h3>
            <p className="text-[15px] sm:text-base text-zinc-300 font-sans leading-relaxed">
              {t("fonctionnalites.creole.description")}
            </p>
          </div>

          {/* Aperçu studio minimaliste séparé par une ligne fine */}
          <div className="relative z-10 pt-5 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-7 h-7 rounded-full bg-[#FF5B22] text-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <p className="font-sans text-sm font-semibold text-white truncate">
                  {lessonPreviewTitle}
                </p>
              </div>
              <span className="font-mono text-xs text-zinc-300 tabular-nums shrink-0">
                {sampleClock}
              </span>
            </div>

            <div
              className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF5B22] to-[#FF8A60] animate-bar-fill"
                style={{ width: `${lessonMilestonePct}%` }}
              />
            </div>
          </div>
        </article>
      </RevealItem>

      {/* 02 — Pensé pour mobile */}
      <RevealItem className="md:col-span-1 lg:col-span-5">
        <article className="group h-full rounded-3xl bg-deep-navy border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/40 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-200">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--home-orange-light)] tabular-nums">
              02 · {t("bento.badgeMobile")}
            </span>
            <Smartphone
              className="w-5 h-5 text-slate-400 dark:text-zinc-500 group-hover:text-[var(--home-orange-light)] transition-colors shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-[-0.02em] leading-snug">
              {t("fonctionnalites.mobile.titre")}
            </h3>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
              {t("fonctionnalites.mobile.description")}
            </p>
          </div>

          {/* Indicateur de flux adaptatif */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-end justify-between gap-4">
            <div className="font-mono text-xs font-medium text-slate-500 dark:text-zinc-400 tabular-nums flex items-center gap-2">
              <span>360p</span>
              <span aria-hidden="true">·</span>
              <span>720p</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--home-orange-light)] font-semibold">
                1080p HD
              </span>
            </div>

            <div
              className="flex items-end gap-1 shrink-0"
              aria-hidden="true"
            >
              <span className="w-1.5 h-2 rounded-full bg-[var(--home-orange)]" />
              <span className="w-1.5 h-3 rounded-full bg-[var(--home-orange)]" />
              <span className="w-1.5 h-4 rounded-full bg-[var(--home-orange)]" />
              <span className="w-1.5 h-5 rounded-full bg-[var(--track-muted)] group-hover:bg-[var(--home-orange)]/75 transition-colors" />
            </div>
          </div>
        </article>
      </RevealItem>

      {/* 03 — Paiement local simple */}
      <RevealItem className="md:col-span-1 lg:col-span-5">
        <article className="group h-full rounded-3xl bg-deep-navy border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/40 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-200">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--home-orange-light)] tabular-nums">
              03 · {t("bento.badgePaiement")}
            </span>
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
              HTG · USD
            </span>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-[-0.02em] leading-snug">
              {t("fonctionnalites.paiement.titre")}
            </h3>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
              {t("fonctionnalites.paiement.description")}
            </p>
          </div>

          {/* Lignes de paiement locales (sans boîtes imbriquées) */}
          <div className="pt-2 border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2.5 font-sans text-sm font-semibold text-ice-white">
                <PaymentBrandLogo method="moncash" size="compact" />
                <span>{t("paiement.moncashTitre")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t("paiement.statutDisponible")}</span>
              </span>
            </div>

            <div className="pt-2.5 flex items-center justify-between gap-3 opacity-80">
              <span className="inline-flex items-center gap-2.5 font-sans text-sm font-medium text-slate-700 dark:text-zinc-300">
                <PaymentBrandLogo method="natcash" size="compact" />
                <span>{t("paiement.natcashTitre")}</span>
              </span>
              <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400 shrink-0">
                {t("paiement.statutAvenir")}
              </span>
            </div>
          </div>
        </article>
      </RevealItem>

      {/* 04 — Accès automatique & progression mémorisée */}
      <RevealItem className="md:col-span-2 lg:col-span-7">
        <article className="group relative h-full overflow-hidden rounded-3xl bg-deep-navy border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/40 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] p-7 sm:p-8 transition-all duration-200">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 52% 64% at 96% 92%, var(--home-orange-glow-soft) 0%, transparent 72%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 h-full grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="sm:col-span-7 h-full flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--home-orange-light)] tabular-nums">
                  04 · {t("bento.badgeAcces")}
                </span>
                <Zap
                  className="w-4 h-4 text-[var(--home-orange-light)] sm:hidden shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-2.5">
                <h3 className="font-display font-bold text-2xl sm:text-[1.65rem] text-ice-white tracking-[-0.02em] leading-snug">
                  {t("fonctionnalites.acces.titre")}
                </h3>
                <p className="text-[15px] sm:text-base text-slate-600 dark:text-zinc-300 font-sans leading-relaxed">
                  {t("fonctionnalites.acces.description")}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-3 gap-y-1.5 font-sans text-sm font-medium text-slate-700 dark:text-zinc-300">
                <span>{t("fonctionnalites.progression.titre")}</span>
                <span
                  className="text-slate-300 dark:text-zinc-600"
                  aria-hidden="true"
                >
                  ·
                </span>
                <span>{t("fonctionnalites.revoir.titre")}</span>
              </div>
            </div>

            <div className="sm:col-span-5 flex sm:flex-col items-center justify-between sm:justify-center gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-[var(--border-subtle)] sm:pl-6">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 96 96"
                  className="w-24 h-24 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="48"
                    cy="48"
                    r={PROGRESS_RADIUS}
                    fill="none"
                    stroke="var(--track-muted)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={PROGRESS_RADIUS}
                    fill="none"
                    stroke="var(--home-orange)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    className="bento-ring-draw"
                    style={{ strokeDashoffset: fullArcOffset }}
                  />
                </svg>
                <span className="absolute font-display font-extrabold text-xl text-ice-white tabular-nums tracking-tight">
                  {t("bento.progressionCent")}
                </span>
              </div>

              <p className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-400 sm:text-center leading-snug max-w-[16ch]">
                {t("hero.studio.accesDebloque")}
              </p>
            </div>
          </div>
        </article>
      </RevealItem>
    </RevealStagger>
  );
}

export default FeaturesBentoGrid;
