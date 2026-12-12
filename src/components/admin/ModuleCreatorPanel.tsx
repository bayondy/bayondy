"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Layers,
  Link2,
  ListPlus,
  Plus,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/apiClient";
import {
  buildModuleBatchPayloads,
  buildNextModuleDefaultTitle,
  parseBulkModuleLines,
  slugifyCourseText,
  type ModuleDraftLessonInput,
} from "@/lib/admin/courseHelpers";
import { getLessonPlaybackInfo, parseLessonVideoInput } from "@/lib/video/lessonVideo";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface ModuleCreatorPanelProps {
  courseId: string;
  existingModulesCount: number;
  presetModule?: { moduleId: string; moduleTitle: string } | null;
  startOrder: number;
  onSaved: (targetModuleKey: string) => Promise<void> | void;
  onCancel: () => void;
}

function fieldClass(hasError?: boolean) {
  return `w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[var(--surface-well)] shadow-2xs dark:shadow-none border ${
    hasError ? "border-red-500 dark:border-red-400" : "border-[var(--border-strong)]"
  } text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-500 text-base sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-[#FF5B22] focus:border-transparent transition-colors min-h-[44px]`;
}

function createEmptyRow(index: number, defaultFreePreview = false): ModuleDraftLessonInput {
  return {
    id: `row-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    title: "",
    videoSource: "",
    durationMinutes: 0,
    isFreePreview: defaultFreePreview,
  };
}

export function ModuleCreatorPanel({
  courseId,
  existingModulesCount,
  presetModule,
  startOrder,
  onSaved,
  onCancel,
}: ModuleCreatorPanelProps) {
  const { t } = useI18n();
  const isPreset = Boolean(presetModule);
  const defaultModuleTitle = useMemo(
    () =>
      presetModule?.moduleTitle ||
      buildNextModuleDefaultTitle(existingModulesCount),
    [presetModule?.moduleTitle, existingModulesCount]
  );

  const [mode, setMode] = useState<"visual" | "bulk">("visual");
  const [moduleTitle, setModuleTitle] = useState(
    presetModule ? presetModule.moduleTitle : defaultModuleTitle
  );
  const [rows, setRows] = useState<ModuleDraftLessonInput[]>(() => [
    createEmptyRow(0, !isPreset && existingModulesCount === 0),
  ]);
  const [bulkText, setBulkText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [errors, setErrors] = useState<string[]>([]);

  const resolvedModuleId = useMemo(() => {
    if (presetModule?.moduleId) return presetModule.moduleId;
    return slugifyCourseText(moduleTitle, 80) || "modil-01";
  }, [presetModule?.moduleId, moduleTitle]);

  const applyTemplate = (presetCount: 2 | 3 | 4) => {
    const templateTitles =
      presetCount === 2
        ? [t("admin.lecons.templateLeconIntro"), t("admin.lecons.templateLeconPratique")]
        : presetCount === 3
          ? [
              t("admin.lecons.templateLeconIntro"),
              t("admin.lecons.templateLeconMethode"),
              t("admin.lecons.templateLeconPratique"),
            ]
          : [
              t("admin.lecons.templateLeconIntro"),
              t("admin.lecons.templateLeconMethode"),
              t("admin.lecons.templateLeconProjet"),
              t("admin.lecons.templateLeconRecap"),
            ];

    setRows((prev) =>
      templateTitles.map((title, idx) => ({
        id: `tpl-${Date.now()}-${idx}`,
        title,
        videoSource: prev[idx]?.videoSource || "",
        durationMinutes: prev[idx]?.durationMinutes || 0,
        isFreePreview: idx === 0 && existingModulesCount === 0 && !isPreset,
      }))
    );
    setMode("visual");
    setErrors([]);
  };

  const addRow = () => {
    if (rows.length >= 25) return;
    setRows((prev) => [...prev, createEmptyRow(prev.length)]);
  };

  const updateRow = (rowId: string, patch: Partial<ModuleDraftLessonInput>) => {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  };

  const removeRow = (rowId: string) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((row) => row.id !== rowId));
  };

  const moveRow = (idx: number, direction: "up" | "down") => {
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= rows.length) return;
    setRows((prev) => {
      const next = [...prev];
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const handleBulkLoad = () => {
    const parsed = parseBulkModuleLines(bulkText, t("catalogue.leconSingulier"));
    if (parsed.length === 0) return;
    setRows(
      parsed.slice(0, 25).map((item, idx) => ({
        ...item,
        id: `bulk-${Date.now()}-${idx}`,
        isFreePreview: idx === 0 && existingModulesCount === 0 && !isPreset,
      }))
    );
    setMode("visual");
    setErrors([]);
  };

  const validLessonsCount = useMemo(
    () =>
      rows.filter(
        (r) =>
          r.title.trim().length > 0 &&
          r.videoSource.trim().length > 0 &&
          parseLessonVideoInput(r.videoSource).ok
      ).length,
    [rows]
  );

  const handleSaveBatch = async () => {
    const nextErrors: string[] = [];
    const trimmedModuleTitle = moduleTitle.trim();
    if (!trimmedModuleTitle) {
      nextErrors.push(t("admin.lecons.erreurModuleTitreRequis"));
    }

    const activeRows = rows.filter(
      (r) => r.title.trim().length > 0 || r.videoSource.trim().length > 0
    );

    if (activeRows.length === 0) {
      nextErrors.push(t("admin.lecons.erreurAucuneLeconValide"));
    } else {
      activeRows.forEach((row, idx) => {
        if (!row.title.trim()) {
          nextErrors.push(
            `${String(idx + 1).padStart(2, "0")} · ${t("admin.lecon.champTitre")}`
          );
        }
        const parsed = parseLessonVideoInput(row.videoSource);
        if (!parsed.ok) {
          nextErrors.push(
            `${String(idx + 1).padStart(2, "0")} · ${parsed.error}`
          );
        }
      });
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors([]);
    setSaving(true);

    const payloads = buildModuleBatchPayloads({
      moduleId: resolvedModuleId,
      moduleTitle: trimmedModuleTitle,
      startOrder,
      lessons: activeRows,
    });

    setSaveProgress({ done: 0, total: payloads.length });

    try {
      for (let i = 0; i < payloads.length; i += 1) {
        const res = await adminFetch(`/api/admin/courses/${courseId}/lessons`, {
          method: "POST",
          body: JSON.stringify({ ...payloads[i], courseId }),
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as {
            errors?: string[];
            error?: string;
          } | null;
          setErrors(
            data && Array.isArray(data.errors)
              ? data.errors
              : [data?.error ?? t("admin.erreurServeur")]
          );
          return;
        }
        setSaveProgress({ done: i + 1, total: payloads.length });
      }

      await onSaved(resolvedModuleId);
    } catch {
      setErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
      setSaveProgress(null);
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-[#FF5B22]/45 bg-[var(--deep-navy)] shadow-[0_18px_40px_-24px_rgba(11,13,18,0.45)]">
      {/* En-tête studio sombre */}
      <div className="bg-[#0B0D12] dark:bg-[#0D111A] text-white px-5 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF5B22]">
            <FolderPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t("admin.lecons.studioModuleBadge")}</span>
          </div>
          <h3 className="font-display font-bold text-base sm:text-lg text-white truncate">
            {isPreset ? presetModule?.moduleTitle : t("admin.lecons.nouveauModule")}
          </h3>
          <p className="font-sans text-xs text-zinc-300 leading-relaxed">
            {t("admin.lecons.studioModuleDesc")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-full bg-white/[0.08] border border-white/10"
            role="group"
            aria-label={t("admin.lecons.studioModuleBadge")}
          >
            <button
              type="button"
              onClick={() => setMode("visual")}
              aria-pressed={mode === "visual"}
              className={`min-h-[34px] px-3 py-1 rounded-full font-sans text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mode === "visual"
                  ? "bg-white text-[#0B0D12]"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("admin.lecons.modeVisuel")}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("bulk")}
              aria-pressed={mode === "bulk"}
              className={`min-h-[34px] px-3 py-1 rounded-full font-sans text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mode === "bulk"
                  ? "bg-white text-[#0B0D12]"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              <ListPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("admin.lecons.modeImportRapide")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label={t("admin.annuler")}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5 bg-[var(--surface-well)]/65 dark:bg-[var(--surface-well)]/80">
        {errors.length > 0 && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs space-y-1"
          >
            {errors.map((err, i) => (
              <div key={i}>{err}</div>
            ))}
          </div>
        )}

        {/* Titre du module + modèles de structure rapide */}
        {!isPreset && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#171D2B] border border-[var(--border-subtle)] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-4 items-end">
              <div className="space-y-1.5">
                <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-zinc-300 block">
                  {t("admin.lecon.champModuleTitre")}
                </label>
                <input
                  type="text"
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  placeholder={t("admin.lecon.champModuleTitrePlaceholder")}
                  className={fieldClass()}
                />
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  {t("admin.lecon.champModuleId")}
                </span>
                <div className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] font-mono text-xs text-slate-700 dark:text-zinc-300 flex items-center truncate">
                  /{resolvedModuleId}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
                {t("admin.lecons.modeleStructureLabel")} :
              </span>
              {(
                [
                  { count: 2 as const, label: t("admin.lecons.modeleRapide2") },
                  { count: 3 as const, label: t("admin.lecons.modeleStandard3") },
                  { count: 4 as const, label: t("admin.lecons.modeleComplet4") },
                ]
              ).map((tpl) => (
                <button
                  key={tpl.count}
                  type="button"
                  onClick={() => applyTemplate(tpl.count)}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[var(--surface-well)] hover:bg-[#FF5B22]/10 border border-[var(--border-subtle)] hover:border-[#FF5B22]/45 font-sans text-xs font-medium text-slate-800 dark:text-zinc-200 hover:text-[#FF5B22] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mode Import rapide par texte */}
        {mode === "bulk" ? (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#171D2B] border border-[var(--border-subtle)] space-y-3">
            <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-zinc-300 block">
              {t("admin.lecons.modeImportRapide")}
            </label>
            <textarea
              rows={5}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={t("admin.lecons.importRapidePlaceholder")}
              className="w-full px-3.5 py-3 rounded-xl bg-[var(--surface-well)] border border-[var(--border-strong)] text-ice-white placeholder:text-slate-500 dark:placeholder:text-zinc-500 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5B22]"
            />
            <p className="font-sans text-xs text-slate-600 dark:text-zinc-400">
              {t("admin.lecons.importRapideHint")}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleBulkLoad}
                disabled={!bulkText.trim()}
                className="min-h-[40px] px-4 py-2 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer transition-colors whitespace-nowrap"
              >
                <ListPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("admin.lecons.genererLecons")}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Mode Constructeur guidé multi-leçons */
          <div className="space-y-3">
            {rows.map((row, idx) => {
              const parsed = row.videoSource.trim()
                ? parseLessonVideoInput(row.videoSource)
                : null;
              const preview =
                parsed && parsed.ok
                  ? getLessonPlaybackInfo({
                      videoProvider: parsed.provider,
                      videoId: parsed.videoId,
                      videoUrl: parsed.videoUrl,
                      youtubeVideoId: parsed.youtubeVideoId,
                    })
                  : null;

              return (
                <div
                  key={row.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#171D2B] border border-[var(--border-subtle)] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#0B0D12] text-white font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-sans text-xs font-semibold text-slate-700 dark:text-zinc-200">
                        {row.title.trim() || `${t("catalogue.leconSingulier")} ${idx + 1}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveRow(idx, "up")}
                        disabled={idx === 0}
                        aria-label={t("admin.lecons.monter")}
                        className="w-8 h-8 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 hover:text-ice-white disabled:opacity-25 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(idx, "down")}
                        disabled={idx === rows.length - 1}
                        aria-label={t("admin.lecons.descendre")}
                        className="w-8 h-8 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 hover:text-ice-white disabled:opacity-25 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          aria-label={t("admin.formations.supprimer")}
                          className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 hover:bg-red-100 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1.45fr_110px] gap-3 items-start">
                    <input
                      type="text"
                      value={row.title}
                      onChange={(e) => updateRow(row.id, { title: e.target.value })}
                      placeholder={t("admin.lecon.champTitrePlaceholder")}
                      aria-label={t("admin.lecon.champTitre")}
                      className={fieldClass()}
                    />

                    <div className="space-y-1.5">
                      <div className="relative">
                        <Link2
                          className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={row.videoSource}
                          onChange={(e) =>
                            updateRow(row.id, { videoSource: e.target.value })
                          }
                          placeholder={t("admin.lecon.champVideoSourcePlaceholder")}
                          aria-label={t("admin.lecon.champVideoSource")}
                          className={`${fieldClass(Boolean(parsed && !parsed.ok))} pl-9`}
                        />
                      </div>

                      {parsed && (
                        <div className="flex items-center gap-2">
                          {parsed.ok && preview ? (
                            <div className="flex items-center gap-2 min-w-0">
                              {preview.thumbnailUrl ? (
                                <div className="relative w-10 h-6 rounded overflow-hidden bg-[#0B0D12] shrink-0">
                                  <Image
                                    src={preview.thumbnailUrl}
                                    alt={row.title || t("admin.lecon.apercuVideo")}
                                    fill
                                    sizes="40px"
                                    referrerPolicy="no-referrer"
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <Video
                                  className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300 truncate">
                                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>
                                  {parsed.provider === "tiktok" ? "TikTok" : "YouTube"}
                                </span>
                              </span>
                            </div>
                          ) : (
                            <span className="font-sans text-[11px] text-red-600 dark:text-red-400">
                              {!parsed.ok ? parsed.error : ""}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <input
                      type="number"
                      min={0}
                      value={row.durationMinutes}
                      onChange={(e) =>
                        updateRow(row.id, {
                          durationMinutes: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      aria-label={t("admin.lecon.champDuree")}
                      placeholder="min"
                      className={fieldClass()}
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-sans text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(row.isFreePreview)}
                      onChange={(e) =>
                        updateRow(row.id, { isFreePreview: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FF5B22] rounded cursor-pointer"
                    />
                    <span>{t("admin.lecon.champApercu")}</span>
                  </label>
                </div>
              );
            })}

            {rows.length < 25 && (
              <button
                type="button"
                onClick={addRow}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-white/70 dark:bg-transparent hover:border-[#FF5B22]/60 text-slate-800 dark:text-zinc-200 hover:text-[#FF5B22] font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("admin.lecons.ajouterLigneLecon")}</span>
              </button>
            )}
          </div>
        )}

        {/* Barre d'action finale */}
        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
            {validLessonsCount}/{rows.length}{" "}
            {rows.length > 1 ? t("catalogue.lecons") : t("catalogue.leconSingulier")}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-slate-800 dark:text-zinc-200 font-sans font-medium text-sm hover:border-[#FF5B22]/45 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t("admin.annuler")}
            </button>

            <button
              type="button"
              onClick={() => void handleSaveBatch()}
              disabled={saving}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#FF5B22] hover:bg-[#e64d17] text-white font-sans font-bold text-sm inline-flex items-center gap-2 shadow-[0_12px_24px_-10px_rgba(255,91,34,0.6)] disabled:opacity-50 cursor-pointer transition-all whitespace-nowrap"
            >
              <span>
                {saving && saveProgress
                  ? `${t("admin.lecons.creationBatchEnCours")} (${saveProgress.done}/${saveProgress.total})`
                  : isPreset
                    ? `${t("admin.lecons.ajouterAuModule")} (${rows.length})`
                    : `${t("admin.lecons.creerLeModule")} (${rows.length})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModuleCreatorPanel;
