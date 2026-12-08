"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  Clock,
  Languages,
  LockOpen,
  RefreshCw,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { RevealItem, RevealStagger } from "@/components/ui/Reveal";
import { computeMilestoneProgressPct } from "@/lib/home/featuresBento";
import { MonCashMark } from "@/components/payment/MonCashPayButton";

export function FeaturesBentoGrid() {
  const { t } = useI18n();

  const features = [
    {
      num: "01",
      title: t("fonctionnalites.creole.titre"),
      desc: t("fonctionnalites.creole.description"),
      spec: t("bento.badgeCreole"),
      Icon: Languages,
    },
    {
      num: "02",
      title: t("fonctionnalites.mobile.titre"),
      desc: t("fonctionnalites.mobile.description"),
      spec: `${t("bento.badgeMobile")} · HD`,
      Icon: Smartphone,
    },
    {
      num: "03",
      title: t("fonctionnalites.paiement.titre"),
      desc: t("fonctionnalites.paiement.description"),
      spec: `MonCash · ${t("bento.badgePaiement")}`,
      Icon: Wallet,
    },
    {
      num: "04",
      title: t("fonctionnalites.acces.titre"),
      desc: t("fonctionnalites.acces.description"),
      spec: t("bento.badgeAcces"),
      Icon: LockOpen,
    },
    {
      num: "05",
      title: t("fonctionnalites.progression.titre"),
      desc: t("fonctionnalites.progression.description"),
      spec: t("bento.badgeProgression"),
      Icon: BookmarkCheck,
    },
    {
      num: "06",
      title: t("fonctionnalites.revoir.titre"),
      desc: t("fonctionnalites.revoir.description"),
      spec: t("bento.badgeRevoir"),
      Icon: RefreshCw,
    },
  ];

  const milestones = [
    {
      num: t("etapes.aprann.numero"),
      label: t("etapes.aprann.titre"),
      lesson: t("hero.apercu.lecon1").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon1Duree"),
    },
    {
      num: t("etapes.kreye.numero"),
      label: t("etapes.kreye.titre"),
      lesson: t("hero.apercu.lecon2").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon2Duree"),
    },
    {
      num: t("etapes.avanse.numero"),
      label: t("etapes.avanse.titre"),
      lesson: t("hero.apercu.lecon3").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon3Duree"),
    },
  ];

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [currency, setCurrency] = useState<"HTG" | "USD">("HTG");

  const activeStep = milestones[activeStepIdx];
  const progressPct = computeMilestoneProgressPct(activeStepIdx, milestones.length);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Matrice architecturale à filets fins 1px — zéro double cadre ni bordure lumineuse */}
      <RevealStagger className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden shadow-[var(--card-shadow)]">
        {features.map((item) => {
          const FeatureIcon = item.Icon;
          return (
            <RevealItem key={item.num} className="flex">
              <article className="group w-full bg-[var(--deep-navy)] dark:bg-[#0D1017] hover:bg-[var(--surface-well)]/45 dark:hover:bg-[#121620] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200 min-w-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0 group-hover:border-[var(--home-orange-vivid)]/50 transition-colors">
                      <FeatureIcon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                      {item.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-lg text-ice-white tracking-tight leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[var(--home-orange-light)] font-semibold truncate">
                    {item.spec}
                  </span>
                  <span className="text-slate-500 dark:text-zinc-500 tabular-nums shrink-0">
                    —
                  </span>
                </div>
              </article>
            </RevealItem>
          );
        })}
      </RevealStagger>

      {/* Bandeau interactif épuré : Rythme d'apprentissage + Paiement local */}
      <div className="rounded-3xl surface-glass border border-[var(--border-subtle)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-y lg:divide-y-0 divide-[var(--border-subtle)]">
        {/* Sélecteur d'étapes 01 · 02 · 03 */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--home-orange-light)] font-semibold">
                {t("fonctionnalites.progression.titre")}
              </p>
              <p className="font-display font-semibold text-base sm:text-lg text-ice-white mt-0.5">
                {activeStep.num}. {activeStep.lesson}
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[var(--home-orange-light)] tabular-nums">
              {progressPct}%
            </span>
          </div>

          <div className="space-y-3">
            <div className="h-1.5 w-full rounded-full bg-[var(--track-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--home-orange)] to-[var(--home-orange-vivid)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {milestones.map((m, idx) => {
                const isSelected = idx === activeStepIdx;
                return (
                  <button
                    key={m.num}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                      isSelected
                        ? "bg-[var(--surface-active)] border-[var(--home-orange-vivid)]/50 text-ice-white"
                        : "bg-[var(--surface-well)]/65 dark:bg-white/[0.03] border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold truncate">
                      {m.num} · {m.label}
                    </span>
                    <span className="hidden sm:inline font-mono text-[10px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
                      {m.duration}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Panneau Paiement local & Devise HTG / USD */}
        <div className="lg:col-span-5 p-5 sm:p-7 bg-[var(--surface-well)]/45 dark:bg-white/[0.02] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-700 dark:text-zinc-300 font-semibold">
              {t("tarifs.moyensTitre").replace(/\s*:\s*$/, "")}
            </span>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--deep-navy)] dark:bg-[#0D1017] border border-[var(--border-subtle)]"
              role="group"
              aria-label="HTG / USD"
            >
              {(["HTG", "USD"] as const).map((unit) => {
                const isSelected = currency === unit;
                return (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setCurrency(unit)}
                    aria-pressed={isSelected}
                    className={`min-h-[36px] px-3 py-1 rounded-lg font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                      isSelected
                        ? "bg-[var(--home-orange)] text-[var(--home-orange-fg)]"
                        : "text-slate-700 dark:text-zinc-300 hover:text-ice-white"
                    }`}
                  >
                    {unit}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] rounded-xl bg-[var(--deep-navy)] dark:bg-[#0D1017] border border-[var(--border-subtle)] overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <MonCashMark size="sm" />
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-ice-white">MonCash</p>
                  <p className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                    {t("tarifs.statutDisponible")} · {t("bento.badgeAcces")}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--home-orange-light)] tabular-nums shrink-0">
                <span>{currency}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-slate-600 dark:text-zinc-400 inline-flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-medium text-sm text-ice-white">NatCash</p>
                  <p className="font-mono text-[10px] text-slate-600 dark:text-zinc-400">
                    {t("tarifs.statutAvenir")}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
                {currency}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeaturesBentoGrid;
