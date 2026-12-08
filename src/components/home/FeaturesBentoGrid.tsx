"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  Clock,
  Languages,
  LockOpen,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { RevealItem, RevealStagger } from "@/components/ui/Reveal";
import { computeMilestoneProgressPct } from "@/lib/home/featuresBento";
import { MonCashMark } from "@/components/payment/MonCashPayButton";

export function FeaturesBentoGrid() {
  const { t } = useI18n();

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
  const [streamQuality, setStreamQuality] = useState<"1080p HD" | "480p">("1080p HD");
  const [currency, setCurrency] = useState<"HTG" | "USD">("HTG");

  const activeStep = milestones[activeStepIdx];
  const progressPct = computeMilestoneProgressPct(activeStepIdx, milestones.length);

  return (
    <RevealStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {/* ── 01 (col-span-2) : Leçons en créole + parcours interactif ──────── */}
      <RevealItem className="md:col-span-2 flex">
        <article className="group w-full rounded-3xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/45 transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden min-w-0">
          <div
            className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-45 dark:opacity-55 group-hover:opacity-75 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(circle, var(--home-orange-glow-soft) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[var(--surface-active)] border border-[var(--home-orange-vivid)]/30 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                  <Languages className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)]">
                  01 · {t("bento.badgeCreole")}
                </span>
              </div>

              <h3 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-tight">
                {t("fonctionnalites.creole.titre")}
              </h3>
              <p className="text-sm sm:text-[15px] text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("fonctionnalites.creole.description")}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="font-display font-bold text-2xl sm:text-3xl text-ice-white tabular-nums">
                {progressPct}%
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                {t("catalogue.langues.ht")}
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3 pt-4 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-sans font-semibold text-ice-white truncate">
                {activeStep.num}. {activeStep.lesson}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)] tabular-nums shrink-0">
                {activeStep.duration}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[var(--track-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--home-orange)] to-[var(--home-orange-vivid)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {milestones.map((m, idx) => {
                const isSelected = idx === activeStepIdx;
                return (
                  <button
                    key={m.num}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                      isSelected
                        ? "bg-[var(--surface-active)] border-[var(--home-orange-vivid)]/50 text-ice-white"
                        : "bg-[var(--surface-well)] dark:bg-white/[0.03] border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold truncate">
                      {m.num} · {m.label}
                    </span>
                    <span className="font-mono text-[10px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
                      {m.duration}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </RevealItem>

      {/* ── 04 (row-span-2) : Ancre contraste obsidienne — Accès automatique ─ */}
      <RevealItem className="md:col-span-2 lg:col-span-1 lg:row-span-2 flex">
        <article className="group w-full rounded-3xl surface-contrast border border-slate-900/15 dark:border-white/[0.10] hover:border-[#FF5B22]/50 transition-colors duration-200 p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden min-w-0">
          <div
            className="absolute -bottom-24 -right-20 w-72 h-72 rounded-full pointer-events-none opacity-65 group-hover:opacity-90 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(circle, rgba(255, 91, 34, 0.24) 0%, transparent 68%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-300 font-semibold">
                MonCash → {t("bento.badgeAcces")}
              </span>
              <ShieldCheck className="w-4 h-4 text-[#FF885C] shrink-0" aria-hidden="true" />
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-sans text-sm font-semibold text-white">
                    {t("paiement.reussi")}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-400 mt-0.5">
                    MonCash · {t("tarifs.statutDisponible")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#FF5B22] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-[0_6px_16px_rgba(255,91,34,0.4)]">
                  <LockOpen className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-sans text-sm font-semibold text-white">
                    {t("fonctionnalites.acces.titre")}
                  </p>
                  <p className="font-mono text-[11px] text-[#FF885C] mt-0.5">
                    3/3 {t("catalogue.lecons")} · {t("bento.badgeRevoir")}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-zinc-300">01 · {t("etapes.aprann.titre")}</span>
                <span className="text-emerald-400 font-semibold">{t("bento.badgeAcces")}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-[#E54813] to-[#FF885C]" />
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                <span>1080p HD</span>
                <span>{t("bento.badgeCreole")}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-5 border-t border-white/10 space-y-2">
            <h3 className="font-display font-bold text-lg sm:text-xl text-white">
              {t("fonctionnalites.acces.titre")}
            </h3>
            <p className="text-sm text-zinc-300 font-sans leading-relaxed">
              {t("fonctionnalites.acces.description")}
            </p>
          </div>
        </article>
      </RevealItem>

      {/* ── 02 : Pensé pour mobile (sélecteur qualité HD / Eco) ────────────── */}
      <RevealItem className="flex">
        <article className="group w-full rounded-3xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/45 transition-all duration-200 p-6 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="w-9 h-9 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                02
              </span>
            </div>

            <div>
              <h3 className="font-display font-semibold text-lg text-ice-white tracking-tight">
                {t("fonctionnalites.mobile.titre")}
              </h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("fonctionnalites.mobile.description")}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)]">
              {t("bento.badgeMobile")}
            </span>
            <button
              type="button"
              onClick={() =>
                setStreamQuality((q) => (q === "1080p HD" ? "480p" : "1080p HD"))
              }
              className="min-h-[32px] px-2.5 rounded-lg bg-[var(--surface-well)] dark:bg-white/[0.06] border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/50 font-mono text-[11px] font-semibold text-ice-white tabular-nums cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
            >
              {streamQuality}
            </button>
          </div>
        </article>
      </RevealItem>

      {/* ── 05 : Suivi de progression ───────────────────────────────────────── */}
      <RevealItem className="flex">
        <article className="group w-full rounded-3xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/45 transition-all duration-200 p-6 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="w-9 h-9 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                <BookmarkCheck className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                05
              </span>
            </div>

            <div>
              <h3 className="font-display font-semibold text-lg text-ice-white tracking-tight">
                {t("fonctionnalites.progression.titre")}
              </h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("fonctionnalites.progression.description")}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[var(--home-orange-light)] font-semibold">
                {t("bento.badgeProgression")}
              </span>
              <span className="text-ice-white font-semibold tabular-nums">100%</span>
            </div>
            <div className="grid grid-cols-3 gap-1" aria-hidden="true">
              <span className="h-1.5 rounded-full bg-[var(--home-orange)]" />
              <span className="h-1.5 rounded-full bg-[var(--home-orange)]" />
              <span className="h-1.5 rounded-full bg-[var(--home-orange)]/45" />
            </div>
          </div>
        </article>
      </RevealItem>

      {/* ── 06 : Visionnage illimité ────────────────────────────────────────── */}
      <RevealItem className="flex">
        <article className="group w-full rounded-3xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/45 transition-all duration-200 p-6 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="w-9 h-9 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-zinc-500 tabular-nums">
                06
              </span>
            </div>

            <div>
              <h3 className="font-display font-semibold text-lg text-ice-white tracking-tight">
                {t("fonctionnalites.revoir.titre")}
              </h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("fonctionnalites.revoir.description")}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 font-mono text-[11px]">
            <span className="text-[var(--home-orange-light)] font-semibold">
              {t("bento.badgeRevoir")}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
              <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
              <span>24/7</span>
            </span>
          </div>
        </article>
      </RevealItem>

      {/* ── 03 (col-span-2) : Paiement local simple HTG / USD ───────────────── */}
      <RevealItem className="md:col-span-2 flex">
        <article className="group w-full rounded-3xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/45 transition-all duration-200 p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[var(--surface-well)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--home-orange-light)]">
                  03 · {t("bento.badgePaiement")}
                </span>
              </div>

              <h3 className="font-display font-bold text-xl text-ice-white tracking-tight">
                {t("fonctionnalites.paiement.titre")}
              </h3>
              <p className="text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed">
                {t("fonctionnalites.paiement.description")}
              </p>
            </div>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[var(--border-subtle)]">
            <div className="px-4 py-3.5 rounded-2xl bg-[var(--surface-active)]/75 border border-[var(--home-orange-vivid)]/40 flex items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <MonCashMark size="sm" />
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-ice-white whitespace-nowrap">
                    MonCash
                  </p>
                  <p className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap truncate">
                    {t("tarifs.statutDisponible")}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--home-orange-light)] tabular-nums shrink-0">
                <span>{currency}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>

            <div className="px-4 py-3.5 rounded-2xl bg-[var(--surface-well)] dark:bg-white/[0.03] border border-[var(--border-subtle)] flex items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[var(--deep-navy)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-slate-600 dark:text-zinc-400 inline-flex items-center justify-center shrink-0">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display font-medium text-sm text-ice-white whitespace-nowrap">
                    NatCash
                  </p>
                  <p className="font-mono text-[10px] text-slate-600 dark:text-zinc-400 whitespace-nowrap truncate">
                    {t("tarifs.statutAvenir")}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
                {currency}
              </span>
            </div>
          </div>
        </article>
      </RevealItem>
    </RevealStagger>
  );
}

export default FeaturesBentoGrid;
