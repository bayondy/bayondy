"use client";

import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { useRequireAuth } from "@/lib/auth/useRequireAuth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VideoPlayer } from "@/components/player/VideoPlayer";
import { LessonList } from "@/components/player/LessonList";
import { LessonComments } from "@/components/player/LessonComments";
import { ProgressBar } from "@/components/player/ProgressBar";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { formatDuration } from "@/lib/courses/format";
import { hasCourseAccess } from "@/lib/learning/access";
import {
  getCourseBySlugForStudent,
  getEnrollment,
  getCourseLessons,
  saveProgress,
  saveProgressViaApi,
  type CourseWithId,
  type LessonWithId,
} from "@/lib/learning/queries";
import {
  clearLocalProgressFallback,
  getBrowserLocalStorage,
  hasUnsyncedFallbackLessons,
  mergeProgressWithFallback,
  normalizeProgress,
  readLocalProgressFallback,
  writeLocalProgressFallback,
} from "@/lib/learning/progress";
import { MAX_COMPLETED_LESSONS, type EnrollmentProgress } from "@/types/firestore";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface PlayerViewProps {
  slug: string;
}

export function PlayerView({ slug }: PlayerViewProps) {
  const { lang, t, localize } = useI18n();
  const searchParams = useSearchParams();
  const requestedLessonId = searchParams.get("lesson");
  const { user, loading: authLoading, isAdmin } = useRequireAuth();

  const [course, setCourse] = useState<CourseWithId | null>(null);
  const [lessons, setLessons] = useState<LessonWithId[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string>("");
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [hasActiveEnrollment, setHasActiveEnrollment] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const [theaterMode, setTheaterMode] = useState(false);

  const [dataLoading, setDataLoading] = useState(true);
  const [notEnrolled, setNotEnrolled] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [savingProgress, setSavingProgress] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const playerStageRef = useRef<HTMLDivElement | null>(null);
  const uid = user?.uid ?? null;

  const persistProgress = useCallback(
    async (
      targetCourseId: string,
      nextProgress: EnrollmentProgress,
      activeEnrolled: boolean,
      activeEnrollmentId: string | null
    ): Promise<void> => {
      if (!user || !uid) {
        throw new Error(t("lecteur.erreurEnregistrement"));
      }

      const storage = getBrowserLocalStorage();
      const normalized = normalizeProgress(nextProgress);

      if (activeEnrolled) {
        try {
          await saveProgress(
            uid,
            targetCourseId,
            normalized,
            lang,
            activeEnrollmentId ?? undefined
          );
          clearLocalProgressFallback(storage, uid, targetCourseId);
          return;
        } catch {
          // Fallback serveur si la règle client bloque (ex. document sans champ source ou id non canonique)
        }
      }

      try {
        const idToken = await user.getIdToken();
        const apiRes = await saveProgressViaApi({
          idToken,
          courseId: targetCourseId,
          progress: normalized,
        });

        if (apiRes.ok) {
          setHasActiveEnrollment(true);
          if (apiRes.enrollmentId) {
            setEnrollmentId(apiRes.enrollmentId);
          }
          clearLocalProgressFallback(storage, uid, targetCourseId);
          return;
        }

        if (isAdmin || apiRes.status === 503 || apiRes.status === 0) {
          writeLocalProgressFallback(storage, uid, targetCourseId, normalized);
          return;
        }

        throw new Error(apiRes.error || t("lecteur.erreurEnregistrement"));
      } catch (err) {
        if (isAdmin) {
          writeLocalProgressFallback(storage, uid, targetCourseId, normalized);
          return;
        }
        throw err;
      }
    },
    [user, uid, lang, isAdmin, t]
  );

  // Chargement sécurisé : Cours -> Inscription (ou accès admin) -> Leçons
  useEffect(() => {
    if (authLoading || !uid) return;
    let cancelled = false;

    async function loadData() {
      try {
        const courseDoc = await getCourseBySlugForStudent(slug, isAdmin);
        if (cancelled) return;
        if (!courseDoc) {
          setNotEnrolled(true);
          setDataLoading(false);
          return;
        }
        setCourse(courseDoc);

        const enrollDoc = await getEnrollment(uid!, courseDoc.id).catch(() => null);
        if (cancelled) return;

        const enrolledActive = enrollDoc?.status === "active";
        setHasActiveEnrollment(enrolledActive);
        setEnrollmentId(enrollDoc?.id ?? null);

        if (!hasCourseAccess({ isAdmin, enrollmentStatus: enrollDoc?.status })) {
          setNotEnrolled(true);
          setDataLoading(false);
          return;
        }

        const storage = getBrowserLocalStorage();
        const localFallback = readLocalProgressFallback(storage, uid!, courseDoc.id);
        const mergedProgress = mergeProgressWithFallback(enrollDoc?.progress, localFallback);
        setCompletedLessonIds(mergedProgress.completedLessonIds);

        if (
          localFallback &&
          hasUnsyncedFallbackLessons(enrollDoc?.progress, localFallback) &&
          user
        ) {
          user
            .getIdToken()
            .then((idToken) =>
              saveProgressViaApi({
                idToken,
                courseId: courseDoc.id,
                progress: mergedProgress,
              })
            )
            .then((res) => {
              if (!cancelled && res.ok) {
                setHasActiveEnrollment(true);
                if (res.enrollmentId) setEnrollmentId(res.enrollmentId);
                clearLocalProgressFallback(storage, uid!, courseDoc.id);
              }
            })
            .catch(() => undefined);
        } else if (localFallback && enrolledActive) {
          clearLocalProgressFallback(storage, uid!, courseDoc.id);
        }

        try {
          const lessonList = await getCourseLessons(courseDoc.id);
          if (cancelled) return;
          setLessons(lessonList);

          if (lessonList.length > 0) {
            const validRequested = requestedLessonId
              ? lessonList.find((l) => l.id === requestedLessonId)
              : undefined;
            const savedLastId = mergedProgress.lastLessonId;
            const validSavedLesson = lessonList.find((l) => l.id === savedLastId);
            setCurrentLessonId(
              validRequested
                ? validRequested.id
                : validSavedLesson
                ? validSavedLesson.id
                : lessonList[0].id
            );
          }
        } catch (lessonErr: unknown) {
          if (cancelled) return;
          const errorCode =
            lessonErr &&
            typeof lessonErr === "object" &&
            "code" in lessonErr &&
            typeof (lessonErr as { code?: unknown }).code === "string"
              ? (lessonErr as { code: string }).code
              : "unknown";

          if (process.env.NODE_ENV === "development") {
            console.warn("[PlayerView] Erreur chargement leçons (code):", errorCode);
          }

          if (errorCode === "permission-denied") {
            setNotEnrolled(true);
          } else {
            setLoadError(t("lecteur.erreur"));
          }
        }
      } catch {
        if (!cancelled) {
          setLoadError(t("lecteur.erreur"));
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, uid, authLoading, isAdmin, reloadNonce]);

  // Synchronise les changements externes de ?lesson= sans effet synchrone
  const [prevRequestedLessonId, setPrevRequestedLessonId] = useState<string | null>(
    requestedLessonId
  );
  if (requestedLessonId !== prevRequestedLessonId) {
    setPrevRequestedLessonId(requestedLessonId);
    if (requestedLessonId && lessons.length > 0) {
      const match = lessons.find((l) => l.id === requestedLessonId);
      if (match && match.id !== currentLessonId) {
        setCurrentLessonId(match.id);
      }
    }
  }

  const currentLessonIndex = useMemo(() => {
    if (lessons.length === 0) return -1;
    const idx = lessons.findIndex((l) => l.id === currentLessonId);
    return idx >= 0 ? idx : 0;
  }, [lessons, currentLessonId]);

  const currentLesson = useMemo(() => {
    if (currentLessonIndex < 0) return undefined;
    return lessons[currentLessonIndex];
  }, [lessons, currentLessonIndex]);

  const previousLesson =
    currentLessonIndex > 0 ? lessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < lessons.length - 1
      ? lessons[currentLessonIndex + 1]
      : null;

  const validCompletedCount = useMemo(() => {
    const lessonIdSet = new Set(lessons.map((l) => l.id));
    return Array.from(new Set(completedLessonIds)).filter((id) =>
      lessonIdSet.has(id)
    ).length;
  }, [lessons, completedLessonIds]);

  const completionPct = useMemo(() => {
    if (lessons.length === 0) return 0;
    return Math.round((validCompletedCount / lessons.length) * 100);
  }, [validCompletedCount, lessons.length]);

  const isCurrentCompleted = useMemo(() => {
    return currentLesson ? completedLessonIds.includes(currentLesson.id) : false;
  }, [currentLesson, completedLessonIds]);

  const syncLessonQueryUrl = useCallback((lessonId: string) => {
    if (typeof window === "undefined") return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lesson", lessonId);
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    } catch {
      // Ignore history errors
    }
  }, []);

  const handleSelectLesson = async (lessonId: string) => {
    if (lessonId === currentLessonId) return;
    setCurrentLessonId(lessonId);
    setSaveError(null);
    syncLessonQueryUrl(lessonId);

    // Sur mobile/tablette, ramène doucement le lecteur dans le champ de vision si on a cliqué depuis la liste
    if (typeof window !== "undefined" && window.innerWidth < 1024 && playerStageRef.current) {
      const rect = playerStageRef.current.getBoundingClientRect();
      if (rect.top < 0 || rect.top > window.innerHeight * 0.45) {
        playerStageRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    if (uid && course?.id) {
      try {
        await persistProgress(
          course.id,
          {
            completedLessonIds,
            lastLessonId: lessonId,
          },
          hasActiveEnrollment,
          enrollmentId
        );
      } catch {
        // Échec silencieux pour le simple changement de position
      }
    }
  };

  const handleToggleCompleted = async (forceComplete = false) => {
    if (!currentLesson || !uid || !course?.id || savingProgress) return;
    const alreadyDone = completedLessonIds.includes(currentLesson.id);
    if (forceComplete && alreadyDone) return;

    const previousCompleted = [...completedLessonIds];
    const newCompleted = alreadyDone
      ? previousCompleted.filter((id) => id !== currentLesson.id)
      : Array.from(new Set([...previousCompleted, currentLesson.id]));

    if (!alreadyDone && newCompleted.length > MAX_COMPLETED_LESSONS) {
      setSaveError(t("lecteur.limiteLeconsDepassee"));
      return;
    }

    setCompletedLessonIds(newCompleted);
    setSaveError(null);

    setSavingProgress(true);
    try {
      await persistProgress(
        course.id,
        {
          completedLessonIds: newCompleted,
          lastLessonId: currentLesson.id,
        },
        hasActiveEnrollment,
        enrollmentId
      );
    } catch (err: unknown) {
      setCompletedLessonIds(previousCompleted);
      const msg = err instanceof Error ? err.message : t("lecteur.erreurEnregistrement");
      setSaveError(msg);
    } finally {
      setSavingProgress(false);
    }
  };

  const handleAutoCompleteOnEnded = useCallback(() => {
    if (!currentLesson || completedLessonIds.includes(currentLesson.id)) return;
    void handleToggleCompleted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLesson, completedLessonIds]);

  const currentLessonDuration = currentLesson
    ? formatDuration(currentLesson.durationMinutes)
    : "";

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-9">
        {authLoading || dataLoading ? (
          <div className="space-y-6" aria-busy="true">
            <div className="h-5 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] w-48 studio-shimmer" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="aspect-video w-full rounded-2xl bg-[#0B0E17] border border-[var(--border-subtle)] studio-shimmer" />
                <div className="h-36 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
              </div>
              <div className="lg:col-span-4 space-y-5">
                <div className="h-24 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
                <div className="h-80 rounded-2xl bg-[var(--surface-glass)] border border-[var(--border-subtle)] studio-shimmer" />
              </div>
            </div>
          </div>
        ) : notEnrolled ? (
          <div className="flex flex-col items-center justify-center text-center p-8 sm:p-14 rounded-2xl surface-glass border border-[var(--border-subtle)] my-10 max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center mb-6 text-brand-light shadow-lg shadow-[var(--brand-glow-soft)]">
              <PortalSymbol size={36} className="opacity-85" />
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-ice-white mb-3">
              {t("lecteur.nonInscrit")}
            </h1>
            <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-200 mb-8 max-w-md leading-relaxed">
              {t("lecteur.nonInscritDescription")}
            </p>
            <Link
              href={localize(`/catalogue/${slug}`)}
              className="min-h-[48px] px-6 py-3 rounded-full bg-brand hover:bg-brand-dark dark:hover:bg-brand-light text-[var(--brand-fg)] font-sans font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-[var(--brand-glow)] transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
            >
              <span>{t("lecteur.boutonVoirFormation")}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl surface-glass border border-[var(--border-subtle)] my-10 max-w-lg mx-auto space-y-5">
            <p className="font-sans text-sm sm:text-base text-red-700 dark:text-red-300">
              {loadError}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDataLoading(true);
                  setLoadError(null);
                  setNotEnrolled(false);
                  setReloadNonce((n) => n + 1);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-brand hover:bg-brand-dark text-[var(--brand-fg)] font-sans font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("progression.reessayer")}</span>
              </button>
              <Link
                href={localize("/mes-formations")}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--surface-well)] hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-sm font-sans font-medium text-ice-white inline-flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("lecteur.retourMesFormations")}</span>
              </Link>
            </div>
          </div>
        ) : !currentLesson || !course ? (
          <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl surface-glass border border-[var(--border-subtle)] my-10 max-w-lg mx-auto space-y-5">
            <p className="font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300">
              {t("lecteur.aucuneLeconTrouvee")}
            </p>
            <Link
              href={localize("/mes-formations")}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-brand hover:bg-brand-dark text-[var(--brand-fg)] font-sans font-semibold text-sm inline-flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("lecteur.retourMesFormations")}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-6">
            {/* Fil d'Ariane + progression rapide + Mode Cinéma */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-mono text-slate-700 dark:text-zinc-200 min-w-0 flex-1">
                <Link
                  href={localize("/mes-formations")}
                  className="hover:text-brand-light transition-colors inline-flex items-center gap-1.5 min-h-[40px] py-1 px-2 -ml-2 rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("lecteur.retourMesFormations")}</span>
                </Link>
                <span className="text-slate-600 dark:text-zinc-400 shrink-0" aria-hidden="true">
                  /
                </span>
                <span className="text-ice-white font-medium truncate">
                  {course.title}
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-600 dark:text-zinc-300">
                  <span>
                    {validCompletedCount}/{lessons.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-brand-light">
                    {completionPct}%
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => setTheaterMode((prev) => !prev)}
                  aria-pressed={theaterMode}
                  className="hidden lg:inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs font-sans font-medium text-slate-700 dark:text-zinc-100 whitespace-nowrap shrink-0 transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                >
                  {theaterMode ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("lecteur.quitterModeCinema")}</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                      <span>{t("lecteur.modeCinema")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Layout responsive :
                - Mobile (<lg) : 1. Vidéo + actions -> 2. Programme -> 3. Commentaires
                - Desktop (>=lg) : Colonne gauche (Vidéo + Commentaires), Colonne droite sticky (Programme) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* 1. Lecteur Vidéo + Carte de leçon */}
              <div
                ref={playerStageRef}
                className={`space-y-5 sm:space-y-6 scroll-mt-20 ${
                  theaterMode ? "lg:col-span-12" : "lg:col-span-8"
                }`}
              >
                <VideoPlayer
                  key={currentLesson.id}
                  lessonTitle={currentLesson.title}
                  youtubeVideoId={currentLesson.youtubeVideoId}
                  videoProvider={currentLesson.videoProvider}
                  videoId={currentLesson.videoId}
                  videoUrl={currentLesson.videoUrl}
                  durationMinutes={currentLesson.durationMinutes}
                  posterImageUrl={course.coverUrl}
                  badgeLabel={currentLesson.moduleTitle || course.title}
                  nextLessonTitle={nextLesson?.title}
                  onNextLesson={
                    nextLesson ? () => handleSelectLesson(nextLesson.id) : undefined
                  }
                  onEnded={handleAutoCompleteOnEnded}
                />

                {/* Carte d'information et barre d'actions de la leçon */}
                <div className="p-4 sm:p-7 rounded-2xl surface-glass border border-[var(--border-subtle)] space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-brand-light">
                        {currentLesson.moduleTitle && (
                          <span className="font-medium">{currentLesson.moduleTitle}</span>
                        )}
                        {currentLesson.moduleTitle && (
                          <span className="text-slate-600 dark:text-zinc-400" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span className="tabular-nums text-slate-700 dark:text-zinc-200">
                          {currentLessonIndex + 1} / {lessons.length}
                        </span>
                        {currentLessonDuration && (
                          <>
                            <span className="text-slate-600 dark:text-zinc-400" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums text-slate-700 dark:text-zinc-200">
                              {currentLessonDuration}
                            </span>
                          </>
                        )}
                      </div>

                      <h1 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-ice-white leading-tight">
                        {currentLesson.title}
                      </h1>
                    </div>

                    {/* Action principale : Basculer l'état Terminée */}
                    <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleCompleted(false)}
                        disabled={savingProgress}
                        aria-pressed={isCurrentCompleted}
                        aria-disabled={savingProgress}
                        className={`w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-full font-sans font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                          isCurrentCompleted
                            ? "bg-[var(--surface-active)] border border-[var(--home-orange-vivid)]/50 text-brand-light hover:brightness-95"
                            : "bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF7847] dark:to-[#FF5B22] hover:brightness-105 text-[var(--brand-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_var(--brand-glow-soft)]"
                        }`}
                      >
                        {savingProgress ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                            <span>{t("lecteur.enregistrement")}</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            <span>{t("lecon.terminee")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Navigation leçon précédente / suivante avec aperçu du titre */}
                  {(previousLesson || nextLesson) && (
                    <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      {previousLesson ? (
                        <button
                          type="button"
                          onClick={() => handleSelectLesson(previousLesson.id)}
                          className={`min-h-[52px] px-4 py-2.5 rounded-xl bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left inline-flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light min-w-0 ${
                            nextLesson ? "sm:col-span-5" : "sm:col-span-6"
                          }`}
                        >
                          <ChevronLeft className="w-4 h-4 text-brand-light shrink-0" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                              {t("lecteur.precedent")}
                            </span>
                            <span className="block font-sans text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-100 truncate">
                              {previousLesson.title}
                            </span>
                          </span>
                        </button>
                      ) : (
                        <div className="hidden sm:block sm:col-span-5" />
                      )}

                      {nextLesson && (
                        <button
                          type="button"
                          onClick={() => handleSelectLesson(nextLesson.id)}
                          className={`min-h-[52px] px-4 py-2.5 rounded-xl border text-left inline-flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light min-w-0 sm:col-span-7 ${
                            isCurrentCompleted
                              ? "bg-brand hover:bg-brand-dark border-transparent text-[var(--brand-fg)] shadow-md shadow-[var(--brand-glow-soft)]"
                              : "bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-slate-800 dark:text-zinc-100"
                          }`}
                        >
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block font-mono text-[11px] ${
                                isCurrentCompleted
                                  ? "text-current opacity-85"
                                  : "text-slate-600 dark:text-zinc-400"
                              }`}
                            >
                              {t("lecteur.suivant")}
                            </span>
                            <span className="block font-sans text-xs sm:text-sm font-semibold truncate">
                              {nextLesson.title}
                            </span>
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              isCurrentCompleted ? "text-current" : "text-brand-light"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  )}

                  {saveError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs sm:text-sm"
                    >
                      {saveError}
                    </div>
                  )}

                  {currentLesson.resources &&
                    currentLesson.resources.some((res) =>
                      /^https?:\/\//i.test((res.url || "").trim())
                    ) && (
                      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
                        <span className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-200 block">
                          {t("lecteur.ressources")} :
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {currentLesson.resources
                            .filter((res) =>
                              /^https?:\/\//i.test((res.url || "").trim())
                            )
                            .map((res, idx) => (
                              <a
                                key={`res-${idx}`}
                                href={res.url.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-xs font-medium text-brand-light hover:underline min-h-[44px]"
                              >
                                <span>{res.label}</span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              </a>
                            ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>

              {/* 2. Colonne Latérale (Progression + Liste des leçons) */}
              <aside
                className={
                  theaterMode
                    ? "lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                    : "lg:col-span-4 lg:row-span-2 space-y-5 lg:sticky lg:top-24"
                }
              >
                <div
                  className={`p-5 sm:p-6 rounded-2xl surface-glass border border-[var(--border-subtle)] space-y-3 ${
                    theaterMode ? "lg:col-span-4" : ""
                  }`}
                >
                  <span className="font-mono text-xs font-medium text-slate-600 dark:text-zinc-300 block">
                    {t("lecteur.progressionGlobale")}
                  </span>
                  <ProgressBar
                    completedCount={validCompletedCount}
                    totalCount={lessons.length}
                    size="md"
                    lang={lang}
                  />
                </div>

                <div
                  className={`p-5 sm:p-6 rounded-2xl surface-glass border border-[var(--border-subtle)] ${
                    theaterMode ? "lg:col-span-8" : ""
                  }`}
                >
                  <LessonList
                    lessons={lessons}
                    currentLessonId={currentLesson.id}
                    completedLessonIds={completedLessonIds}
                    onSelectLesson={handleSelectLesson}
                  />
                </div>
              </aside>

              {/* 3. Espace commentaires par leçon (création élève/admin, suppression admin uniquement) */}
              <div className={theaterMode ? "lg:col-span-12" : "lg:col-span-8"}>
                <LessonComments
                  key={currentLesson.id}
                  courseId={course.id}
                  lessonId={currentLesson.id}
                  user={user}
                  isAdmin={isAdmin}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
