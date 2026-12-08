"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  LockOpen,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  clampSeekSeconds,
  computeChecklistCompletionPct,
  computeCourseOverallPct,
  computeLessonProgressPct,
  cycleStudioStepIndex,
  formatSecondsToTime,
  getPlaybackSpeedMultiplier,
  parseTimeToSeconds,
  toggleChecklistItem,
} from "@/lib/home/heroPreview";

interface StudioLessonStage {
  id: number;
  num: string;
  pillarTitle: string;
  pillarDesc: string;
  lessonTitle: string;
  duration: string;
  durationSec: number;
  initialElapsedSec: number;
}

const SPEEDS = ["1x", "1.25x", "1.5x"] as const;
const AUDIO_BAR_HEIGHTS = [34, 72, 48, 88, 60, 82, 44, 76, 56, 68];

export function HeroPreview() {
  const { t, localize } = useI18n();

  const stages: StudioLessonStage[] = [
    {
      id: 0,
      num: t("etapes.aprann.numero"),
      pillarTitle: t("etapes.aprann.titre"),
      pillarDesc: t("etapes.aprann.description"),
      lessonTitle: t("hero.apercu.lecon1").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon1Duree"),
      durationSec: parseTimeToSeconds(t("hero.apercu.lecon1Duree")) || 765,
      initialElapsedSec: 192,
    },
    {
      id: 1,
      num: t("etapes.kreye.numero"),
      pillarTitle: t("etapes.kreye.titre"),
      pillarDesc: t("etapes.kreye.description"),
      lessonTitle: t("hero.apercu.lecon2").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon2Duree"),
      durationSec: parseTimeToSeconds(t("hero.apercu.lecon2Duree")) || 1100,
      initialElapsedSec: 684,
    },
    {
      id: 2,
      num: t("etapes.avanse.numero"),
      pillarTitle: t("etapes.avanse.titre"),
      pillarDesc: t("etapes.avanse.description"),
      lessonTitle: t("hero.apercu.lecon3").replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon3Duree"),
      durationSec: parseTimeToSeconds(t("hero.apercu.lecon3Duree")) || 1450,
      initialElapsedSec: 1450,
    },
  ];

  const workshopTasks = [
    t("hero.studio.tache1"),
    t("hero.studio.tache2"),
    t("hero.studio.tache3"),
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [elapsedByStage, setElapsedByStage] = useState<number[]>(() =>
    stages.map((s) => s.initialElapsedSec)
  );
  const [checkedTasks, setCheckedTasks] = useState<boolean[]>([true, true, false]);
  const scrubberRef = useRef<HTMLDivElement>(null);

  const activeStage = stages[activeIdx];
  const currentElapsedSec = elapsedByStage[activeIdx] ?? activeStage.initialElapsedSec;
  const lessonProgressPct = computeLessonProgressPct(
    currentElapsedSec,
    activeStage.durationSec
  );
  const courseOverallPct = computeCourseOverallPct(
    activeIdx,
    currentElapsedSec,
    activeStage.durationSec,
    stages.length
  );
  const checklistPct = computeChecklistCompletionPct(checkedTasks);

  useEffect(() => {
    if (!isPlaying) return;
    const multiplier = getPlaybackSpeedMultiplier(SPEEDS[speedIdx]);
    const intervalMs = Math.max(250, Math.round(1000 / multiplier));
    const timer = window.setInterval(() => {
      setElapsedByStage((prev) => {
        const next = [...prev];
        const curr = next[activeIdx] ?? 0;
        const max = stages[activeIdx]?.durationSec ?? 765;
        next[activeIdx] = curr + 1 >= max ? 0 : curr + 1;
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, activeIdx, speedIdx]);

  const handleSelectStage = (idx: number) => {
    setActiveIdx(idx);
  };

  const handleStep = (direction: 1 | -1) => {
    setActiveIdx((prev) => cycleStudioStepIndex(prev, direction, stages.length));
  };

  const handleScrub = (clientX: number) => {
    const track = scrubberRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    const seekSec = clampSeekSeconds(ratio, activeStage.durationSec);
    setElapsedByStage((prev) => {
      const next = [...prev];
      next[activeIdx] = seekSec;
      return next;
    });
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 15 : -15;
    setElapsedByStage((prev) => {
      const next = [...prev];
      next[activeIdx] = Math.max(
        0,
        Math.min(activeStage.durationSec, (next[activeIdx] ?? 0) + delta)
      );
      return next;
    });
  };

  return (
    <div
      data-testid="hero-studio-showcase"
      className="mt-10 sm:mt-14 w-full max-w-5xl relative animate-hero-4 text-left"
    >
      <div
        className="absolute -inset-6 -z-10 pointer-events-none opacity-40 dark:opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 68% 48% at 62% 18%, var(--home-orange-glow) 0%, var(--home-orange-glow-soft) 48%, transparent 76%)",
        }}
        aria-hidden="true"
      />

      {/* Vitrine architecturale unifiée — zéro fausse barre de navigateur */}
      <section
        aria-label={t("hero.studio.etiquette")}
        className="rounded-3xl surface-glass border border-[var(--border-subtle)] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Colonne gauche : Sélecteur éditorial à filets fins */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] flex flex-col justify-between bg-[var(--deep-navy)] dark:bg-transparent">
            <div>
              <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[var(--home-orange)] text-[var(--home-orange-fg)] inline-flex items-center justify-center font-display font-bold text-xs shrink-0 shadow-xs">
                    B
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--home-orange-light)] font-semibold truncate">
                      {t("hero.studio.etiquette")}
                    </p>
                    <p className="font-display font-semibold text-sm text-ice-white truncate">
                      {t("accueil.titre")}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
                  {t("hero.studio.dureeTotale")}
                </span>
              </div>

              {/* Navigation compacte mobile (<lg) */}
              <div className="lg:hidden grid grid-cols-3 border-b border-[var(--border-subtle)] bg-[var(--surface-well)]/55">
                {stages.map((stage, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      aria-pressed={isActive}
                      className={`min-h-[48px] px-2 py-2.5 flex flex-col items-center justify-center gap-0.5 text-center border-r last:border-r-0 border-[var(--border-subtle)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--home-orange-light)] ${
                        isActive
                          ? "bg-[var(--surface-active)] text-ice-white"
                          : "text-slate-700 dark:text-zinc-400 hover:bg-[var(--surface-glass)]"
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          isActive
                            ? "text-[var(--home-orange-light)]"
                            : "text-slate-500 dark:text-zinc-500"
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span className="font-display font-semibold text-xs truncate max-w-full">
                        {stage.pillarTitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Liste éditoriale desktop (lg+) */}
              <div className="hidden lg:block divide-y divide-[var(--border-subtle)]">
                {stages.map((stage, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleSelectStage(idx)}
                      aria-pressed={isActive}
                      className={`relative w-full text-left px-6 py-5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--home-orange-light)] ${
                        isActive
                          ? "bg-[var(--surface-active)]/65 dark:bg-white/[0.035]"
                          : "hover:bg-[var(--surface-well)]/60 dark:hover:bg-white/[0.02]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-studio-rail-indicator"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--home-orange)]"
                          aria-hidden="true"
                        />
                      )}

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-baseline gap-3.5 min-w-0">
                          <span
                            className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                              isActive
                                ? "text-[var(--home-orange-light)]"
                                : "text-slate-500 dark:text-zinc-500"
                            }`}
                          >
                            {stage.num}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`font-display font-semibold text-base leading-snug ${
                                isActive
                                  ? "text-ice-white"
                                  : "text-slate-700 dark:text-zinc-300"
                              }`}
                            >
                              {stage.pillarTitle}
                            </p>
                            <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5 truncate">
                              {stage.lessonTitle}
                            </p>
                            {isActive && (
                              <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 mt-2 leading-relaxed">
                                {stage.pillarDesc}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums shrink-0 pt-0.5">
                          {stage.duration}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:flex items-center justify-between gap-4 px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--surface-sidebar)]">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-600 dark:text-zinc-400">
                    {t("hero.apercu.progression")}
                  </span>
                  <span className="font-semibold text-[var(--home-orange-light)] tabular-nums">
                    {courseOverallPct}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1" aria-hidden="true">
                  {stages.map((stage, idx) => {
                    const fill =
                      idx < activeIdx
                        ? 100
                        : idx === activeIdx
                          ? lessonProgressPct
                          : 0;
                    return (
                      <div
                        key={stage.id}
                        className="h-1 rounded-full bg-[var(--track-muted)] overflow-hidden"
                      >
                        <div
                          className="h-full rounded-full bg-[var(--home-orange)] transition-all duration-300"
                          style={{ width: `${fill}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label={t("hero.studio.etapePrecedente")}
                  className="w-10 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--deep-navy)] dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 hover:border-[var(--home-orange-vivid)]/60 hover:text-[var(--home-orange-light)] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label={t("hero.studio.etapeSuivante")}
                  className="w-10 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--deep-navy)] dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 hover:border-[var(--home-orange-vivid)]/60 hover:text-[var(--home-orange-light)] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Colonne droite : Scène studio dynamique */}
          <div className="lg:col-span-7 relative p-4 sm:p-6 lg:p-8 bg-[var(--surface-well)]/55 dark:bg-[#090B10]/85 flex flex-col justify-between gap-5 overflow-hidden">
            <div
              className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(var(--canvas-dots) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
              aria-hidden="true"
            />
            <div
              className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-40 dark:opacity-55"
              style={{
                background:
                  "radial-gradient(circle, var(--home-orange-glow-soft) 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--home-orange-light)] font-semibold">
                  {activeStage.num} · {activeStage.pillarTitle}
                </p>
                <p className="font-display font-semibold text-base sm:text-lg text-ice-white truncate mt-0.5">
                  {activeStage.lessonTitle}
                </p>
              </div>

              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-zinc-300 tabular-nums shrink-0">
                {activeStage.duration}
              </span>
            </div>

            <div className="relative z-10 flex-1 flex items-center">
              <AnimatePresence mode="wait">
                {activeIdx === 0 && (
                  <motion.div
                    key="stage-0"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-stretch"
                  >
                    <div className="sm:col-span-6 rounded-2xl surface-contrast border border-white/[0.12] p-4 sm:p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF885C]">
                          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("bento.badgeMobile")}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)
                          }
                          aria-label={`${t("hero.apercu.vitesseLecture")} ${SPEEDS[speedIdx]}`}
                          className="min-h-[34px] px-2.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 font-mono text-[11px] font-semibold text-zinc-100 tabular-nums cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF885C]"
                        >
                          {SPEEDS[speedIdx]}
                        </button>
                      </div>

                      <div className="py-2 flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((prev) => !prev)}
                          aria-label={
                            isPlaying
                              ? activeStage.lessonTitle
                              : t("lecteur.lancerVideo")
                          }
                          className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#FF7847] to-[#FF5B22] text-white flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(255,91,34,0.45)] hover:brightness-105 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF885C]"
                        >
                          {isPlaying ? (
                            <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
                          ) : (
                            <Play
                              className="w-5 h-5 translate-x-0.5 fill-current"
                              aria-hidden="true"
                            />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-end gap-1 h-6" aria-hidden="true">
                            {AUDIO_BAR_HEIGHTS.map((heightPct, i) => (
                              <motion.span
                                key={i}
                                className="flex-1 max-w-[6px] rounded-full bg-gradient-to-t from-[#FF5B22] to-[#FFA07A]"
                                initial={false}
                                animate={
                                  isPlaying
                                    ? {
                                        height: [
                                          `${Math.max(25, heightPct * 0.4)}%`,
                                          `${heightPct}%`,
                                          `${Math.max(30, heightPct * 0.55)}%`,
                                        ],
                                        opacity: [0.6, 1, 0.7],
                                      }
                                    : {
                                        height: `${Math.max(24, heightPct * 0.35)}%`,
                                        opacity: 0.45,
                                      }
                                }
                                transition={
                                  isPlaying
                                    ? {
                                        duration: 0.85 + (i % 3) * 0.14,
                                        repeat: Infinity,
                                        repeatType: "reverse",
                                      }
                                    : { duration: 0.2 }
                                }
                              />
                            ))}
                          </div>
                          <p className="font-mono text-[10px] text-zinc-300 truncate">
                            {t("bento.badgeCreole")} · 1080p HD
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div
                          ref={scrubberRef}
                          role="slider"
                          tabIndex={0}
                          aria-label={t("hero.apercu.progression")}
                          aria-valuemin={0}
                          aria-valuemax={activeStage.durationSec}
                          aria-valuenow={currentElapsedSec}
                          onClick={(e) => handleScrub(e.clientX)}
                          onKeyDown={handleSliderKeyDown}
                          className="py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF885C] rounded"
                        >
                          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#FF5B22] to-[#FF9269] transition-all duration-200"
                              style={{ width: `${lessonProgressPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-300 tabular-nums">
                          <span>{formatSecondsToTime(currentElapsedSec)}</span>
                          <span className="text-zinc-400">{activeStage.duration}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-6 rounded-2xl bg-[var(--deep-navy)] dark:bg-white/[0.04] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                            {t("hero.apercu.listeTitre")}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--home-orange-light)] tabular-nums">
                            {lessonProgressPct}%
                          </span>
                        </div>

                        <div className="divide-y divide-[var(--border-subtle)]">
                          {stages.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => handleSelectStage(idx)}
                              className="w-full min-h-[40px] py-2 flex items-center justify-between gap-2 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                                    idx === activeIdx
                                      ? "text-[var(--home-orange-light)]"
                                      : "text-slate-500 dark:text-zinc-500"
                                  }`}
                                >
                                  {s.num}
                                </span>
                                <span
                                  className={`text-xs truncate transition-colors ${
                                    idx === activeIdx
                                      ? "font-semibold text-ice-white"
                                      : "text-slate-700 dark:text-zinc-300 group-hover:text-ice-white"
                                  }`}
                                >
                                  {s.lessonTitle}
                                </span>
                              </span>
                              <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums shrink-0">
                                {s.duration}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-700 dark:text-zinc-300">
                          {t("fonctionnalites.creole.titre")}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[var(--home-orange-light)]">
                          {t("bento.badgeCreole")}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeIdx === 1 && (
                  <motion.div
                    key="stage-1"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full rounded-2xl bg-[var(--deep-navy)] dark:bg-white/[0.04] border border-[var(--border-subtle)] p-4 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--home-orange-light)] font-semibold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("hero.studio.atelierTitre")}</span>
                        </p>
                        <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300 mt-1">
                          {t("hero.studio.atelierDesc")}
                        </p>
                      </div>
                      <span className="font-display font-bold text-xl text-ice-white tabular-nums">
                        {checklistPct}%
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {workshopTasks.map((taskLabel, tIdx) => {
                        const isDone = Boolean(checkedTasks[tIdx]);
                        return (
                          <button
                            key={taskLabel}
                            type="button"
                            onClick={() =>
                              setCheckedTasks((prev) => toggleChecklistItem(prev, tIdx))
                            }
                            aria-pressed={isDone}
                            className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] ${
                              isDone
                                ? "bg-[var(--surface-active)]/70 border-[var(--home-orange-vivid)]/45 text-ice-white"
                                : "bg-[var(--surface-well)]/60 dark:bg-white/[0.03] border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 hover:border-[var(--border-strong)]"
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                  isDone
                                    ? "bg-[var(--home-orange)] border-[var(--home-orange)] text-[var(--home-orange-fg)]"
                                    : "border-[var(--border-strong)] bg-transparent"
                                }`}
                                aria-hidden="true"
                              >
                                {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.6} />}
                              </span>
                              <span className="font-sans text-xs sm:text-sm font-medium truncate">
                                {taskLabel}
                              </span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums shrink-0">
                              0{tIdx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1 space-y-1.5">
                      <div className="h-1.5 w-full rounded-full bg-[var(--track-muted)] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--home-orange)] to-[var(--home-orange-vivid)]"
                          initial={false}
                          animate={{ width: `${checklistPct}%` }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeIdx === 2 && (
                  <motion.div
                    key="stage-2"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full space-y-4"
                  >
                    <div className="rounded-2xl surface-contrast border border-white/[0.12] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 inline-flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-400 font-semibold">
                            {t("paiement.methodeLocaleBadge")}
                          </p>
                          <p className="font-display font-semibold text-base text-white mt-0.5">
                            {t("hero.studio.accesDebloque")}
                          </p>
                          <p className="font-sans text-xs text-zinc-300 mt-1">
                            {t("paiement.uniquePaiement")}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#FF885C] shrink-0">
                        <LockOpen className="w-4 h-4" aria-hidden="true" />
                        <span>{t("bento.badgeAcces")}</span>
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[var(--deep-navy)] dark:bg-white/[0.04] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--home-orange-light)] font-semibold">
                          {t("fonctionnalites.progression.titre")}
                        </p>
                        <p className="font-sans text-sm font-semibold text-ice-white">
                          {t("hero.studio.reprendre")}
                        </p>
                        <p className="font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                          3/3 {t("catalogue.lecons")} · {t("bento.badgeRevoir")}
                        </p>
                      </div>

                      <Link
                        href={localize("/formations")}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)]"
                      >
                        <span>{t("hero.cta")}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative z-10 pt-3.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-700 dark:text-zinc-300 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)]"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{t("bento.badgeCreole")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check
                    className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)]"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{t("bento.badgePaiement")}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleStep(1)}
                className="min-h-[36px] inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--home-orange-light)] hover:underline cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
              >
                <span>{t("hero.studio.etapeSuivante")}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HeroPreview;
