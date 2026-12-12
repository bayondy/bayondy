"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  FileEdit,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/apiClient";
import { isValidCoverUrl } from "@/lib/admin/cover";
import { removeCourseFromList } from "@/lib/admin/courseDeletion";
import { filterAdminCourses } from "@/lib/admin/filters";
import { DeleteCourseDialog } from "@/components/admin/DeleteCourseDialog";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { formatDuration, formatPrice } from "@/lib/courses/format";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseRow {
  id: string;
  slug: string;
  title: string;
  shortDescription?: string;
  status: "draft" | "published";
  modulesCount?: number;
  lessonsCount: number;
  durationMinutes?: number;
  level: string;
  coverUrl?: string | null;
  priceUSD?: number | null;
  priceHTG?: number | null;
}

export default function AdminFormationsPage() {
  const { t } = useI18n();
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const [courseToDelete, setCourseToDelete] = useState<CourseRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchCourses() {
      try {
        const res = await adminFetch("/api/admin/courses");
        if (!res.ok) {
          if (!cancelled) setError(t("admin.erreurChargement"));
          return;
        }
        const data = (await res.json()) as { courses: CourseRow[] };
        if (!cancelled) setCourses(data.courses);
      } catch {
        if (!cancelled) setError(t("admin.erreurChargement"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchCourses();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    let totalLessons = 0;
    for (const c of courses) {
      if (c.status === "published") published++;
      else draft++;
      totalLessons += c.lessonsCount || 0;
    }
    return { all: courses.length, published, draft, totalLessons };
  }, [courses]);

  const filteredCourses = useMemo(
    () => filterAdminCourses(courses, search, statusFilter),
    [courses, search, statusFilter]
  );

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await adminFetch(`/api/admin/courses/${courseToDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setDeleteError(data?.error ?? t("admin.formations.erreurSuppression"));
        return;
      }
      setCourses((prev) => removeCourseFromList(prev, courseToDelete.id));
      setCourseToDelete(null);
    } catch {
      setDeleteError(t("admin.formations.erreurSuppression"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Studio Catalog Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B0D12] border border-white/10 text-white px-6 py-7 sm:px-8 sm:py-8 shadow-[0_24px_60px_-24px_rgba(7,8,10,0.4)]">
        <div
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full border border-white/[0.07]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-85"
          style={{
            background:
              "radial-gradient(circle at 90% 15%, rgba(255,91,34,0.22) 0%, rgba(255,91,34,0.05) 38%, transparent 65%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl min-w-0">
            <div className="inline-flex items-center gap-3">
              <span className="w-6 h-px bg-[#FF5B22]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FF7A47]">
                {t("admin.formations.heroListeBadge")}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] leading-[1.06] text-white text-balance">
                {t("admin.formations.titre")}
              </h1>
              <p className="font-sans text-sm sm:text-base text-zinc-300 leading-relaxed">
                {t("admin.formations.sousTitre")}
              </p>
            </div>

            {!loading && !error && courses.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-zinc-300 tabular-nums">
                <span>
                  <strong className="text-white font-semibold">{counts.published}</strong>{" "}
                  {t("admin.statut.publie").toLowerCase()}
                </span>
                <span className="text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  <strong className="text-white font-semibold">{counts.draft}</strong>{" "}
                  {t("admin.statut.brouillon").toLowerCase()}
                </span>
                <span className="text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  <strong className="text-[#FF7A47] font-semibold">{counts.totalLessons}</strong>{" "}
                  {t("admin.formations.totalLeconsLabel")}
                </span>
              </div>
            )}
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3">
            <Link
              href="/admin/formations/new"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans font-semibold text-sm transition-all duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("admin.formations.nouvelle")}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      {!loading && !error && courses.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-600 dark:text-ice-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.formations.rechercher")}
              aria-label={t("admin.formations.rechercher")}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] shadow-2xs dark:shadow-none text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] shadow-2xs dark:shadow-none self-start md:self-auto"
            role="group"
            aria-label={t("admin.formations.titre")}
          >
            {(
              [
                { key: "all", label: t("admin.formations.filtreTout"), count: counts.all },
                { key: "published", label: t("admin.statut.publie"), count: counts.published },
                { key: "draft", label: t("admin.statut.brouillon"), count: counts.draft },
              ] as Array<{ key: "all" | "published" | "draft"; label: string; count: number }>
            ).map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  aria-pressed={active}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                    active
                      ? "bg-[#0B0D12] text-white dark:bg-brand dark:text-[var(--brand-fg)] font-semibold"
                      : "text-slate-700 dark:text-ice-white/70 hover:text-slate-950 dark:hover:text-ice-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] opacity-80 tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl surface-glass border border-[var(--border-subtle)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      ) : courses.length === 0 ? (
        <div className="p-10 sm:p-12 text-center rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center">
            <PortalSymbol accent="brand" size={28} />
          </div>
          <p className="font-sans text-slate-600 dark:text-ice-white/70 text-sm">
            {t("admin.formations.vide")}
          </p>
          <Link
            href="/admin/formations/new"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans font-semibold text-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.nouvelle")}</span>
          </Link>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] text-slate-600 dark:text-ice-white/60 text-sm">
          {t("admin.formations.aucunResultat")}
        </div>
      ) : (
        <div className="rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] divide-y divide-[var(--border-subtle)] overflow-hidden">
          {filteredCourses.map((c) => {
            const hasCover = isValidCoverUrl(c.coverUrl);
            const durationText = formatDuration(c.durationMinutes ?? 0);
            const { hasPrice, formattedHTG, formattedUSD } = formatPrice(
              c.priceUSD ?? null,
              c.priceHTG ?? null,
              "fr"
            );
            const priceSummary = hasPrice ? formattedHTG || formattedUSD : "";
            const excerpt = extractCourseExcerpt(c.shortDescription, null, 110);
            const modulesCount = typeof c.modulesCount === "number" ? c.modulesCount : 0;

            return (
              <div
                key={c.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--surface-subtle)] transition-colors"
              >
                <Link
                  href={`/admin/formations/${c.id}`}
                  className="flex-1 min-w-0 flex items-center gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded-xl"
                >
                  <div className="relative w-24 sm:w-28 aspect-video rounded-xl overflow-hidden bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0 flex items-center justify-center">
                    {hasCover && c.coverUrl ? (
                      <Image
                        src={c.coverUrl}
                        alt={c.title}
                        fill
                        referrerPolicy="no-referrer"
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <PortalSymbol accent="brand" size={24} className="opacity-75" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-display font-bold tracking-[-0.015em] text-ice-white text-base sm:text-[17px] truncate group-hover:text-brand-light transition-colors">
                        {c.title}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-xs font-medium ${
                          c.status === "published"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        · {c.status === "published" ? t("admin.statut.publie") : t("admin.statut.brouillon")}
                      </span>
                    </div>
                    {excerpt && (
                      <p className="font-sans text-xs sm:text-[13px] text-slate-600 dark:text-ice-white/65 truncate">
                        {excerpt}
                      </p>
                    )}
                    <p className="font-mono text-xs text-slate-600 dark:text-ice-white/55 flex items-center gap-2 flex-wrap tabular-nums">
                      {modulesCount > 0 && (
                        <>
                          <span>
                            {modulesCount}{" "}
                            {modulesCount > 1
                              ? t("catalogue.modules")
                              : t("catalogue.moduleSingulier")}
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>
                        {c.lessonsCount}{" "}
                        {c.lessonsCount > 1
                          ? t("catalogue.lecons")
                          : t("catalogue.leconSingulier")}
                      </span>
                      {durationText && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{durationText}</span>
                        </>
                      )}
                      {priceSummary && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-ice-white font-semibold">{priceSummary}</span>
                        </>
                      )}
                      {c.level && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t(`catalogue.niveaux.${c.level}`)}</span>
                        </>
                      )}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <Link
                    href={`/admin/formations/${c.id}?tab=details`}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-strong)] dark:border-[var(--border-subtle)] bg-white dark:bg-[var(--surface-well)] text-slate-800 dark:text-ice-white/85 hover:text-brand-light hover:border-brand/50 font-sans text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                  >
                    <FileEdit className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("admin.formations.modifierFiche")}</span>
                  </Link>

                  <Link
                    href={`/admin/formations/${c.id}`}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0B0D12] hover:bg-[#1E222B] dark:bg-brand dark:hover:bg-brand-light text-white dark:text-[var(--brand-fg)] font-sans text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t("admin.formations.gererProgramme")}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setCourseToDelete(c);
                    }}
                    aria-label={`${t("admin.formations.supprimer")} ${c.title}`}
                    title={t("admin.formations.supprimer")}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border border-red-200 dark:border-red-500/25 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeleteCourseDialog
        open={Boolean(courseToDelete)}
        courseTitle={courseToDelete?.title ?? ""}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) {
            setCourseToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
