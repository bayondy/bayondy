"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  FolderPlus,
  Link2,
  PlayCircle,
  Plus,
  Rocket,
  Save,
  Trash2,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/apiClient";
import {
  buildNextModuleDefaultTitle,
  computeCourseReadiness,
  computeTotalLessonsDuration,
  groupDraftLessonsByModule,
  groupLessonsByModule,
  normalizeDraftInitialLessons,
  slugifyCourseText,
  type DraftInitialLesson,
} from "@/lib/admin/courseHelpers";
import { parseLessonVideoInput } from "@/lib/video/lessonVideo";
import { CoverImageField } from "@/components/admin/CoverImageField";
import { CourseCardPreview } from "@/components/admin/CourseCardPreview";
import {
  CourseCurriculumBuilder,
  type CurriculumLesson,
} from "@/components/admin/CourseCurriculumBuilder";
import { CourseDescriptionEditor } from "@/components/admin/CourseDescriptionEditor";
import { DeleteCourseDialog } from "@/components/admin/DeleteCourseDialog";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AdminCourse {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  level: string;
  language: string;
  status: "draft" | "published";
  durationMinutes: number;
  coverUrl: string | null;
  priceUSD: number | null;
  priceHTG: number | null;
  lessonsCount: number;
}

function FieldGroup({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-600 dark:text-ice-white/50">{hint}</p>}
    </div>
  );
}

function inputClass() {
  return "w-full px-4 py-3 rounded-xl bg-white dark:bg-[var(--surface-well)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-light focus:border-transparent transition-colors min-h-[48px]";
}

function SectionPanel({
  step,
  title,
  action,
  children,
}: {
  step: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-faint)] pb-3.5">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] font-mono text-xs font-semibold text-brand-light tabular-nums flex items-center justify-center shrink-0">
            {step}
          </span>
          <h2 className="font-display font-bold tracking-[-0.015em] text-ice-white text-base sm:text-lg">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function AdminFormationDetailContent() {
  const { t, localize } = useI18n();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const isNew = id === "new";
  const router = useRouter();

  const [course, setCourse] = useState<AdminCourse | null>(null);
  const [lessons, setLessons] = useState<CurriculumLesson[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [justCreated, setJustCreated] = useState(false);
  const [activeTab, setActiveTab] = useState<"curriculum" | "details">(
    isNew ? "details" : "curriculum"
  );

  const [form, setForm] = useState({
    slug: "",
    title: "",
    shortDescription: "",
    description: "",
    level: "debutant",
    language: "ht",
    status: "draft" as "draft" | "published",
    durationMinutes: 0,
    coverUrl: "",
    priceUSD: "",
    priceHTG: "",
  });
  const [initialSnapshot, setInitialSnapshot] = useState<string>("");
  const [slugTouched, setSlugTouched] = useState(false);

  // Initial draft lessons when creating a new course
  const [draftLessons, setDraftLessons] = useState<DraftInitialLesson[]>([]);
  const [publishAfterCreate, setPublishAfterCreate] = useState(false);
  const [savingPhase, setSavingPhase] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [courseErrors, setCourseErrors] = useState<string[]>([]);
  const [courseSuccess, setCourseSuccess] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [deleteCourseError, setDeleteCourseError] = useState<string | null>(null);

  const moduleGroups = useMemo(() => groupLessonsByModule(lessons), [lessons]);
  const draftModuleGroups = useMemo(
    () => groupDraftLessonsByModule(draftLessons),
    [draftLessons]
  );
  const totalLessonsDuration = useMemo(
    () =>
      isNew
        ? computeTotalLessonsDuration(draftLessons)
        : computeTotalLessonsDuration(lessons),
    [isNew, draftLessons, lessons]
  );

  const effectiveLessonsCount = useMemo(() => {
    if (!isNew) return lessons.length;
    return draftLessons.filter((d) => {
      if (!d.title.trim() || !d.videoSource.trim()) return false;
      return parseLessonVideoInput(d.videoSource).ok;
    }).length;
  }, [isNew, lessons.length, draftLessons]);

  const effectiveModulesCount = useMemo(() => {
    if (!isNew) return moduleGroups.length;
    const modSet = new Set(
      draftLessons
        .filter((d) => d.title.trim() && d.videoSource.trim())
        .map((d) => slugifyCourseText(d.moduleTitle.trim() || "Module 1", 80) || "modil-01")
    );
    return modSet.size;
  }, [isNew, moduleGroups.length, draftLessons]);

  const readiness = useMemo(
    () =>
      computeCourseReadiness({
        title: form.title,
        description: form.description,
        coverUrl: form.coverUrl,
        priceHTG: form.priceHTG,
        priceUSD: form.priceUSD,
        lessonsCount: effectiveLessonsCount,
      }),
    [
      form.title,
      form.description,
      form.coverUrl,
      form.priceHTG,
      form.priceUSD,
      effectiveLessonsCount,
    ]
  );

  const currentSnapshot = useMemo(() => JSON.stringify(form), [form]);
  const isDirty = !isNew && initialSnapshot !== "" && initialSnapshot !== currentSnapshot;

  const loadCourse = useCallback(async () => {
    if (isNew) return;
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        course: AdminCourse;
        lessons: CurriculumLesson[];
      };
      setCourse(data.course);
      setLessons(data.lessons.filter((l) => !l.archived));
      const nextForm = {
        slug: data.course.slug,
        title: data.course.title,
        shortDescription: data.course.shortDescription,
        description: data.course.description,
        level: data.course.level,
        language: data.course.language,
        status: data.course.status,
        durationMinutes: data.course.durationMinutes,
        coverUrl: data.course.coverUrl ?? "",
        priceUSD: data.course.priceUSD !== null ? String(data.course.priceUSD) : "",
        priceHTG: data.course.priceHTG !== null ? String(data.course.priceHTG) : "",
      };
      setForm(nextForm);
      setInitialSnapshot(JSON.stringify(nextForm));
    } catch {
      // Ignorer erreur de refresh silencieux
    }
  }, [id, isNew]);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function init() {
      try {
        const res = await adminFetch(`/api/admin/courses/${id}`);
        if (!res.ok) {
          if (!cancelled) setLoading(false);
          return;
        }
        const data = (await res.json()) as {
          course: AdminCourse;
          lessons: CurriculumLesson[];
        };
        if (!cancelled) {
          const activeLessons = data.lessons.filter((l) => !l.archived);
          setCourse(data.course);
          setLessons(activeLessons);
          const nextForm = {
            slug: data.course.slug,
            title: data.course.title,
            shortDescription: data.course.shortDescription,
            description: data.course.description,
            level: data.course.level,
            language: data.course.language,
            status: data.course.status,
            durationMinutes: data.course.durationMinutes,
            coverUrl: data.course.coverUrl ?? "",
            priceUSD: data.course.priceUSD !== null ? String(data.course.priceUSD) : "",
            priceHTG: data.course.priceHTG !== null ? String(data.course.priceHTG) : "",
          };
          setForm(nextForm);
          setInitialSnapshot(JSON.stringify(nextForm));
          if (typeof window !== "undefined") {
            const sp = new URLSearchParams(window.location.search);
            if (sp.get("created") === "1") {
              setJustCreated(true);
              setActiveTab("curriculum");
            } else if (sp.get("tab") === "details") {
              setActiveTab("details");
            }
          }
        }
      } catch {
        // Ignorer
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: isNew && !slugTouched ? slugifyCourseText(value, 80) : prev.slug,
    }));
  };

  const addDraftModule = () => {
    const nextModuleTitle = buildNextModuleDefaultTitle(draftModuleGroups.length);
    setDraftLessons((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${prev.length}`,
        moduleTitle: nextModuleTitle,
        title: "",
        videoSource: "",
        durationMinutes: 0,
        isFreePreview: prev.length === 0,
      },
    ]);
  };

  const addLessonToDraftModule = (moduleTitle: string) => {
    setDraftLessons((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${prev.length}`,
        moduleTitle,
        title: "",
        videoSource: "",
        durationMinutes: 0,
        isFreePreview: prev.length === 0,
      },
    ]);
  };

  const updateDraftModuleTitle = (moduleKey: string, nextTitle: string) => {
    setDraftLessons((prev) =>
      prev.map((row) => {
        const raw = row.moduleTitle.trim() || "Module 1";
        const rowKey = slugifyCourseText(raw, 80) || raw.toLowerCase();
        return rowKey === moduleKey ? { ...row, moduleTitle: nextTitle } : row;
      })
    );
  };

  const updateDraftLesson = (
    draftId: string,
    patch: Partial<DraftInitialLesson>
  ) => {
    setDraftLessons((prev) =>
      prev.map((row) => (row.id === draftId ? { ...row, ...patch } : row))
    );
  };

  const removeDraftLesson = (draftId: string) => {
    setDraftLessons((prev) => prev.filter((row) => row.id !== draftId));
  };

  const saveCourse = async () => {
    setCourseErrors([]);
    setCourseSuccess(false);

    // Validate draft lessons first if creating
    const activeDrafts = isNew
      ? draftLessons.filter(
          (d) => d.title.trim().length > 0 || d.videoSource.trim().length > 0
        )
      : [];

    if (isNew && activeDrafts.length > 0) {
      const draftValidationErrors: string[] = [];
      activeDrafts.forEach((d, idx) => {
        if (!d.title.trim()) {
          draftValidationErrors.push(
            `${t("catalogue.leconSingulier")} ${idx + 1} : ${t("admin.lecon.champTitre")}`
          );
        }
        const parsed = parseLessonVideoInput(d.videoSource);
        if (!parsed.ok) {
          draftValidationErrors.push(
            `${t("catalogue.leconSingulier")} ${idx + 1} : ${parsed.error}`
          );
        }
      });
      if (draftValidationErrors.length > 0) {
        setCourseErrors(draftValidationErrors);
        return;
      }
    }

    setSaving(true);
    setSavingPhase(isNew ? t("admin.formations.creationEnCours") : null);

    const normalizedSlug = slugifyCourseText(form.slug.trim() || form.title.trim(), 80);
    const computedDraftDuration =
      isNew && form.durationMinutes === 0 && activeDrafts.length > 0
        ? computeTotalLessonsDuration(activeDrafts)
        : form.durationMinutes;

    const payload: Record<string, unknown> = {
      title: form.title,
      shortDescription: form.shortDescription,
      description: form.description,
      level: form.level,
      language: form.language,
      status: form.status,
      durationMinutes: parseInt(String(computedDraftDuration), 10) || 0,
      coverUrl: form.coverUrl.trim() || null,
      priceUSD: form.priceUSD !== "" ? parseFloat(form.priceUSD) : null,
      priceHTG: form.priceHTG !== "" ? parseFloat(form.priceHTG) : null,
    };
    if (isNew && normalizedSlug) payload.slug = normalizedSlug;

    try {
      let res: Response;
      if (isNew) {
        res = await adminFetch("/api/admin/courses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { id: string };

          // Create drafted initial lessons sequentially
          if (activeDrafts.length > 0) {
            setSavingPhase(t("admin.formations.creationLeconsEnCours"));
            const normalized = normalizeDraftInitialLessons(activeDrafts);
            for (const lessonPayload of normalized) {
              const lessonRes = await adminFetch(
                `/api/admin/courses/${data.id}/lessons`,
                {
                  method: "POST",
                  body: JSON.stringify({ ...lessonPayload, courseId: data.id }),
                }
              );
              if (!lessonRes.ok) {
                // Redirect to curriculum editor if a lesson failed so admin doesn't lose the created course
                router.replace(`/admin/formations/${data.id}?created=1`);
                return;
              }
            }

            if (publishAfterCreate && readiness.readyToPublish) {
              await adminFetch(`/api/admin/courses/${data.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: "published" }),
              }).catch(() => undefined);
            }
          }

          setJustCreated(true);
          router.replace(`/admin/formations/${data.id}?created=1`);
          return;
        }
      } else {
        res = await adminFetch(`/api/admin/courses/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setCourseSuccess(true);
          await loadCourse();
          return;
        }
      }
      const data = (await res.json().catch(() => null)) as {
        errors?: string[];
        error?: string;
      } | null;
      setCourseErrors(
        data && Array.isArray(data.errors)
          ? data.errors
          : [data?.error ?? t("admin.erreurServeur")]
      );
    } catch {
      setCourseErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
      setSavingPhase(null);
    }
  };

  const toggleStatus = async () => {
    if (!course) return;
    setSaving(true);
    setCourseErrors([]);
    const newStatus = course.status === "published" ? "draft" : "published";
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        setCourseErrors([data.error ?? t("admin.erreurServeur")]);
      } else {
        await loadCourse();
      }
    } catch {
      setCourseErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteCourse = async () => {
    if (isNew || !course) return;
    setDeletingCourse(true);
    setDeleteCourseError(null);
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setDeleteCourseError(data?.error ?? t("admin.formations.erreurSuppression"));
        return;
      }
      router.replace("/admin/formations");
    } catch {
      setDeleteCourseError(t("admin.formations.erreurSuppression"));
    } finally {
      setDeletingCourse(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 bg-[#0B0D12] rounded-3xl border border-white/10" />
        <div className="h-48 bg-deep-navy rounded-2xl border border-[var(--border-subtle)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Studio Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B0D12] border border-white/10 text-white px-6 py-6 sm:px-8 sm:py-7 shadow-[0_24px_60px_-24px_rgba(7,8,10,0.4)]">
        <div
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full border border-white/[0.07]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(circle at 90% 15%, rgba(255,91,34,0.2) 0%, rgba(255,91,34,0.04) 38%, transparent 65%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/admin/formations"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-zinc-300 hover:text-[#FF7A47] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("admin.formations.retourListe")}</span>
            </Link>

            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF7A47]">
              {isNew
                ? t("admin.formations.heroNouvelleBadge")
                : t("admin.formations.heroModifierBadge")}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex-1 min-w-0 space-y-1.5">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] leading-[1.08] text-white truncate">
                {isNew
                  ? form.title.trim() || t("admin.formations.nouvelle")
                  : course?.title ?? ""}
              </h1>
              {course ? (
                <div className="flex items-center gap-2.5 flex-wrap font-mono text-xs">
                  <span
                    className={
                      course.status === "published"
                        ? "text-emerald-400 font-semibold"
                        : "text-amber-300 font-medium"
                    }
                  >
                    {course.status === "published"
                      ? t("admin.statut.publie")
                      : t("admin.statut.brouillon")}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="text-zinc-400">/{course.slug}</span>
                  {isDirty && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="text-[#FF7A47] font-medium">
                        {t("admin.formations.modificationsNonEnregistrees")}
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <p className="font-sans text-xs sm:text-sm text-zinc-300 max-w-2xl">
                  {t("admin.formations.creationNote")}
                </p>
              )}
            </div>

            {!isNew && course && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {course.status === "published" && (
                  <Link
                    href={localize(`/formations/${course.slug}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-white font-sans font-medium text-xs sm:text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF7A47] shrink-0" aria-hidden="true" />
                    <span>{t("admin.formations.voirPagePublique")}</span>
                  </Link>
                )}
                {lessons.length > 0 && (
                  <Link
                    href={localize(`/mes-formations/${course.slug}`)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-white font-sans font-medium text-xs sm:text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22]"
                  >
                    <PlayCircle className="w-4 h-4 text-[#FF7A47] shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.boutonAcceder")}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={toggleStatus}
                  disabled={saving}
                  className={`shrink-0 min-h-[42px] px-5 py-2 rounded-xl font-sans font-semibold text-xs sm:text-sm transition-all duration-200 disabled:opacity-50 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    course.status === "published"
                      ? "bg-white text-[#0B0D12] hover:bg-zinc-100"
                      : "bg-[#FF5B22] text-white hover:bg-[#E84D15]"
                  }`}
                >
                  {saving
                    ? t("admin.enregistrement")
                    : course.status === "published"
                    ? t("admin.formations.depublier")
                    : t("admin.formations.publier")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteCourseError(null);
                    setDeleteDialogOpen(true);
                  }}
                  disabled={saving || deletingCourse}
                  className="shrink-0 inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 hover:bg-red-500/25 font-sans font-medium text-xs sm:text-sm transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("admin.formations.supprimer")}</span>
                </button>
              </div>
            )}
          </div>

          {/* 3-Step Creation/Publishing Progress Strip */}
          <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                if (!isNew) setActiveTab("details");
              }}
              className={`px-3.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                activeTab === "details"
                  ? "bg-white/[0.1] border-white/25 text-white"
                  : "bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]"
              } ${!isNew ? "cursor-pointer" : "cursor-default"}`}
            >
              <span className="truncate">{t("admin.formations.etapeFiche")}</span>
              {readiness.hasTitle && readiness.hasDescription ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isNew) setActiveTab("curriculum");
              }}
              disabled={isNew}
              className={`px-3.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                activeTab === "curriculum"
                  ? "bg-white/[0.1] border-white/25 text-white"
                  : "bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]"
              } disabled:opacity-75 disabled:cursor-default ${!isNew ? "cursor-pointer" : ""}`}
            >
              <span className="truncate">{t("admin.formations.etapeProgramme")}</span>
              {readiness.hasLessons ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
              )}
            </button>

            <div className="px-3.5 py-2 rounded-xl border bg-white/[0.03] border-white/10 text-zinc-300 flex items-center justify-between gap-2">
              <span className="truncate">{t("admin.formations.etapePublication")}</span>
              {course?.status === "published" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : readiness.readyToPublish ? (
                <Rocket className="w-4 h-4 text-[#FF7A47] shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>
      </section>

      {!isNew && justCreated && (
        <div className="p-4 rounded-2xl bg-[var(--surface-active)] dark:bg-brand/10 border border-[var(--home-orange-vivid)]/40 dark:border-brand/30 text-ice-white text-sm flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-light shrink-0" aria-hidden="true" />
          <span>{t("admin.formations.creeeBanniere")}</span>
        </div>
      )}

      {/* Onglets de travail pour une formation existante */}
      {!isNew && (
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] shadow-2xs dark:shadow-none"
          role="tablist"
          aria-label={course?.title || t("admin.formations.titre")}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "curriculum"}
            onClick={() => setActiveTab("curriculum")}
            className={`min-h-[42px] px-4 py-2 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              activeTab === "curriculum"
                ? "bg-[#0B0D12] text-white dark:bg-brand dark:text-[var(--brand-fg)] font-semibold"
                : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.ongletProgramme")}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({moduleGroups.length}/{lessons.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "details"}
            onClick={() => setActiveTab("details")}
            className={`min-h-[42px] px-4 py-2 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              activeTab === "details"
                ? "bg-[#0B0D12] text-white dark:bg-brand dark:text-[var(--brand-fg)] font-semibold"
                : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.ongletFiche")}</span>
          </button>
        </div>
      )}

      {/* Vue Programme & Leçons groupée par module */}
      {!isNew && activeTab === "curriculum" && (
        <CourseCurriculumBuilder
          courseId={id}
          lessons={lessons}
          autoOpenFirstForm={justCreated}
          onRefresh={loadCourse}
          onLessonSaved={() => setJustCreated(false)}
        />
      )}

      {/* Vue Fiche, Tarifs, Visuel, Premières leçons & Aperçu Studio */}
      {(isNew || activeTab === "details") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {courseErrors.length > 0 && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs space-y-1"
              >
                {courseErrors.map((e, i) => (
                  <div key={i}>{e}</div>
                ))}
              </div>
            )}
            {courseSuccess && (
              <div className="p-4 rounded-xl bg-[var(--surface-active)] dark:bg-brand/15 border border-[var(--home-orange-vivid)]/40 dark:border-brand/30 text-brand-light text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("admin.formations.succesEnregistrement")}</span>
              </div>
            )}

            <SectionPanel step="01" title={t("admin.formations.sectionIdentite")}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className={isNew ? "" : "sm:col-span-2"}>
                  <FieldGroup label={t("admin.formations.champTitre")}>
                    <input
                      className={inputClass()}
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder={t("admin.formations.champTitrePlaceholder")}
                    />
                  </FieldGroup>
                </div>

                {isNew && (
                  <FieldGroup
                    label={t("admin.formations.champSlug")}
                    hint={t("admin.formations.champSlugHint")}
                  >
                    <input
                      className={inputClass()}
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((p) => ({
                          ...p,
                          slug: slugifyCourseText(e.target.value, 80),
                        }));
                      }}
                      placeholder={t("admin.formations.champSlugPlaceholder")}
                    />
                  </FieldGroup>
                )}

                <FieldGroup label={t("admin.formations.champNiveau")}>
                  <select
                    className={inputClass()}
                    value={form.level}
                    onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
                  >
                    <option value="debutant">{t("catalogue.niveaux.debutant")}</option>
                    <option value="intermediaire">
                      {t("catalogue.niveaux.intermediaire")}
                    </option>
                    <option value="avance">{t("catalogue.niveaux.avance")}</option>
                  </select>
                </FieldGroup>

                <FieldGroup label={t("admin.formations.champLangue")}>
                  <select
                    className={inputClass()}
                    value={form.language}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, language: e.target.value }))
                    }
                  >
                    <option value="ht">{t("catalogue.langues.ht")}</option>
                    <option value="fr">{t("catalogue.langues.fr")}</option>
                    <option value="en">{t("catalogue.langues.en")}</option>
                  </select>
                </FieldGroup>
              </div>
            </SectionPanel>

            <SectionPanel step="02" title={t("admin.formations.sectionDescription")}>
              <CourseDescriptionEditor
                shortDescription={form.shortDescription}
                description={form.description}
                onShortDescriptionChange={(value) =>
                  setForm((p) => ({ ...p, shortDescription: value }))
                }
                onDescriptionChange={(value) =>
                  setForm((p) => ({ ...p, description: value }))
                }
              />
            </SectionPanel>

            <SectionPanel
              step="03"
              title={t("admin.formations.sectionTarifs")}
              action={
                totalLessonsDuration > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        durationMinutes: totalLessonsDuration,
                      }))
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] hover:border-brand/40 text-xs font-sans font-medium text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t("admin.formations.calculerDuree")} ({totalLessonsDuration} min)
                    </span>
                  </button>
                ) : undefined
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <FieldGroup label={t("admin.formations.champDuree")}>
                  <input
                    type="number"
                    className={inputClass()}
                    value={form.durationMinutes}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        durationMinutes: parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    min={0}
                  />
                </FieldGroup>
                <FieldGroup label={t("admin.formations.champPrixHTG")}>
                  <input
                    type="number"
                    step="1"
                    className={inputClass()}
                    value={form.priceHTG}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priceHTG: e.target.value }))
                    }
                    placeholder={t("admin.formations.champPrixPlaceholder")}
                    min={0}
                  />
                </FieldGroup>
                <FieldGroup label={t("admin.formations.champPrixUSD")}>
                  <input
                    type="number"
                    step="0.01"
                    className={inputClass()}
                    value={form.priceUSD}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priceUSD: e.target.value }))
                    }
                    placeholder={t("admin.formations.champPrixPlaceholder")}
                    min={0}
                  />
                </FieldGroup>
              </div>
            </SectionPanel>

            <SectionPanel step="04" title={t("admin.formations.sectionCouverture")}>
              <CoverImageField
                courseId={isNew ? undefined : id}
                value={form.coverUrl}
                courseTitle={form.title}
                onChange={(nextUrl) => setForm((p) => ({ ...p, coverUrl: nextUrl }))}
                onPersisted={async () => {
                  await loadCourse();
                }}
              />
            </SectionPanel>

            {/* Quick Initial Modules & Lessons section during creation */}
            {isNew && (
              <SectionPanel
                step="05"
                title={t("admin.formations.sectionPremieresLecons")}
                action={
                  <button
                    type="button"
                    onClick={addDraftModule}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#0B0D12] text-white dark:bg-[#FF5B22] font-sans text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    <FolderPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("admin.formations.nouveauModuleDraft")}</span>
                  </button>
                }
              >
                <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-ice-white/65">
                  {t("admin.formations.premieresLeconsDesc")}
                </p>

                {draftModuleGroups.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[var(--surface-well)] border border-dashed border-[var(--border-strong)] text-center space-y-3">
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-ice-white/60">
                      {t("admin.formations.aucuneLeconInitiale")}
                    </p>
                    <button
                      type="button"
                      onClick={addDraftModule}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-xs font-sans font-semibold text-ice-white hover:border-[#FF5B22]/50 hover:text-[#FF5B22] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FolderPlus className="w-3.5 h-3.5 text-[#FF5B22]" aria-hidden="true" />
                      <span>{t("admin.formations.nouveauModuleDraft")}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draftModuleGroups.map((group, modIdx) => (
                      <div
                        key={`${group.key}-${modIdx}`}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-well)]/60 overflow-hidden"
                      >
                        <div className="p-3.5 sm:p-4 bg-[var(--surface-well)] border-b border-[var(--border-faint)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[#0B0D12] text-white font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                              {String(modIdx + 1).padStart(2, "0")}
                            </span>
                            <input
                              type="text"
                              value={group.moduleTitle}
                              onChange={(e) =>
                                updateDraftModuleTitle(group.key, e.target.value)
                              }
                              aria-label={t("admin.lecon.champModuleTitre")}
                              placeholder={t("admin.lecon.champModuleTitrePlaceholder")}
                              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-sm font-display font-bold text-ice-white focus:outline-none focus:ring-2 focus:ring-[#FF5B22]"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => addLessonToDraftModule(group.moduleTitle)}
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FF5B22]/12 border border-[#FF5B22]/30 text-[#FF5B22] hover:bg-[#FF5B22]/20 font-sans font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{t("admin.formations.ajouterLeconModuleDraft")}</span>
                          </button>
                        </div>

                        <div className="p-3.5 space-y-3">
                          {group.lessons.map((draft, dIdx) => {
                            const parsed = draft.videoSource.trim()
                              ? parseLessonVideoInput(draft.videoSource)
                              : null;

                            return (
                              <div
                                key={draft.id}
                                className="p-3.5 rounded-xl bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-subtle)] space-y-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-xs font-semibold text-[#FF5B22] tabular-nums">
                                    {String(dIdx + 1).padStart(2, "0")} ·{" "}
                                    {t("catalogue.leconSingulier")}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeDraftLesson(draft.id)}
                                    aria-label={t("admin.formations.supprimer")}
                                    className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 hover:bg-red-100 flex items-center justify-center cursor-pointer transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-[1.1fr_1.4fr_105px] gap-3 items-start">
                                  <input
                                    type="text"
                                    value={draft.title}
                                    onChange={(e) =>
                                      updateDraftLesson(draft.id, {
                                        title: e.target.value,
                                      })
                                    }
                                    placeholder={t("admin.lecon.champTitrePlaceholder")}
                                    className={inputClass()}
                                  />

                                  <div className="space-y-1">
                                    <div className="relative">
                                      <Link2
                                        className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                        aria-hidden="true"
                                      />
                                      <input
                                        type="text"
                                        value={draft.videoSource}
                                        onChange={(e) =>
                                          updateDraftLesson(draft.id, {
                                            videoSource: e.target.value,
                                          })
                                        }
                                        placeholder={t(
                                          "admin.lecon.champVideoSourcePlaceholder"
                                        )}
                                        className={`${inputClass()} pl-10`}
                                      />
                                    </div>
                                    {parsed && (
                                      <p
                                        className={`text-xs font-mono ${
                                          parsed.ok
                                            ? "text-emerald-700 dark:text-emerald-300"
                                            : "text-red-600 dark:text-red-400"
                                        }`}
                                      >
                                        {parsed.ok
                                          ? parsed.provider === "tiktok"
                                            ? t("admin.lecon.sourceDetecteeTikTok")
                                            : t("admin.lecon.sourceDetecteeYoutube")
                                          : parsed.error}
                                      </p>
                                    )}
                                  </div>

                                  <input
                                    type="number"
                                    min={0}
                                    value={draft.durationMinutes}
                                    onChange={(e) =>
                                      updateDraftLesson(draft.id, {
                                        durationMinutes:
                                          parseInt(e.target.value, 10) || 0,
                                      })
                                    }
                                    placeholder={t("admin.lecon.champDuree")}
                                    aria-label={t("admin.lecon.champDuree")}
                                    className={inputClass()}
                                  />
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs font-sans text-slate-700 dark:text-ice-white/80 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(draft.isFreePreview)}
                                    onChange={(e) =>
                                      updateDraftLesson(draft.id, {
                                        isFreePreview: e.target.checked,
                                      })
                                    }
                                    className="w-4 h-4 accent-[#FF5B22] rounded cursor-pointer"
                                  />
                                  <span>{t("admin.lecon.champApercu")}</span>
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {readiness.readyToPublish && (
                      <label className="p-3.5 rounded-xl bg-[var(--surface-active)] dark:bg-brand/12 border border-[var(--home-orange-vivid)]/40 flex items-center gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={publishAfterCreate}
                          onChange={(e) => setPublishAfterCreate(e.target.checked)}
                          className="w-4 h-4 accent-[#FF5B22] rounded cursor-pointer shrink-0"
                        />
                        <span className="font-sans text-xs sm:text-sm font-semibold text-ice-white">
                          {t("admin.formations.publierApresCreation")}
                        </span>
                      </label>
                    )}
                  </div>
                )}
              </SectionPanel>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={saveCourse}
                disabled={saving}
                className="min-h-[48px] px-7 py-3 rounded-full bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light whitespace-nowrap"
              >
                <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {savingPhase
                    ? savingPhase
                    : saving
                    ? t("admin.enregistrement")
                    : isNew
                    ? publishAfterCreate && readiness.readyToPublish
                      ? t("admin.formations.creerEtPublier")
                      : t("admin.formations.creerEtContinuer")
                    : t("admin.enregistrer")}
                </span>
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-5">
            {/* Dark Studio Readiness & Quick Save Panel */}
            <div className="rounded-2xl bg-[#0B0D12] border border-white/10 p-5 text-white space-y-4 shadow-[0_18px_40px_-20px_rgba(7,8,10,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-400">
                  {t("admin.formations.etatPublication")}
                </span>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    readiness.readyToPublish ? "text-emerald-400" : "text-amber-300"
                  }`}
                >
                  {readiness.readyToPublish
                    ? t("admin.formations.pretAPublier")
                    : t("admin.formations.nonPretAPublier")}{" "}
                  · {readiness.completedRequired}/{readiness.totalRequired}
                </span>
              </div>

              <ul className="divide-y divide-white/10 text-xs">
                {[
                  { label: t("admin.formations.checkTitre"), ok: readiness.hasTitle },
                  {
                    label: t("admin.formations.checkDescription"),
                    ok: readiness.hasDescription,
                  },
                  { label: t("admin.formations.checkLecons"), ok: readiness.hasLessons },
                  {
                    label: t("admin.formations.checkCouverture"),
                    ok: readiness.hasCover,
                  },
                  { label: t("admin.formations.checkTarif"), ok: readiness.hasPrice },
                ].map((item, idx) => (
                  <li
                    key={`ready-${idx}`}
                    className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
                  >
                    <span
                      className={item.ok ? "text-zinc-100" : "text-zinc-400"}
                    >
                      {item.label}
                    </span>
                    {item.ok ? (
                      <Check
                        className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-3.5 h-3.5 text-zinc-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={saveCourse}
                disabled={saving}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {savingPhase
                    ? savingPhase
                    : saving
                    ? t("admin.enregistrement")
                    : isNew
                    ? publishAfterCreate && readiness.readyToPublish
                      ? t("admin.formations.creerEtPublier")
                      : t("admin.formations.creerEtContinuer")
                    : t("admin.enregistrer")}
                </span>
              </button>
            </div>

            <CourseCardPreview
              title={form.title}
              shortDescription={form.shortDescription}
              description={form.description}
              level={form.level}
              language={form.language}
              coverUrl={form.coverUrl}
              durationMinutes={
                form.durationMinutes > 0
                  ? form.durationMinutes
                  : totalLessonsDuration
              }
              modulesCount={effectiveModulesCount}
              lessonsCount={effectiveLessonsCount}
              priceUSD={form.priceUSD}
              priceHTG={form.priceHTG}
            />
          </aside>
        </div>
      )}

      {!isNew && course && (
        <DeleteCourseDialog
          open={deleteDialogOpen}
          courseTitle={course.title}
          deleting={deletingCourse}
          error={deleteCourseError}
          onCancel={() => {
            if (!deletingCourse) {
              setDeleteDialogOpen(false);
              setDeleteCourseError(null);
            }
          }}
          onConfirm={confirmDeleteCourse}
        />
      )}
    </div>
  );
}

export default function AdminFormationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-36 bg-[#0B0D12] rounded-3xl border border-white/10" />
          <div className="h-48 bg-deep-navy rounded-2xl border border-[var(--border-subtle)]" />
        </div>
      }
    >
      <AdminFormationDetailContent />
    </Suspense>
  );
}
