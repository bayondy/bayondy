import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { getPublishedCourses } from "@/lib/courses/queries";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { formatDuration } from "@/lib/courses/format";
import { PaymentBrandLogo } from "@/components/payment/MonCashPayButton";
import { PriceTag } from "@/components/course/PriceTag";
import { CoverImage } from "@/components/ui/CoverImage";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

export async function FeaturedCourse({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const courses = await getPublishedCourses();
  const course = courses[0] ?? null;

  if (course) {
    const levelLabel = course.level
      ? t(`catalogue.niveaux.${course.level}`, lang)
      : "";
    const languageLabel = course.language
      ? t(`catalogue.coursEnLangue.${course.language}`, lang)
      : "";
    const durationText = formatDuration(course.durationMinutes);
    const metaParts = [levelLabel, languageLabel].filter(Boolean);

    const excerpt = extractCourseExcerpt(
      course.shortDescription,
      course.description,
      170
    );

    const syllabusModules = Array.isArray(course.syllabus) ? course.syllabus : [];
    const modulesCount = syllabusModules.length;

    const moduleLeadLessons = syllabusModules
      .map((mod) => {
        const firstLesson = Array.isArray(mod.lessons) ? mod.lessons[0] : null;
        return firstLesson
          ? { title: firstLesson.title, moduleTitle: mod.title }
          : null;
      })
      .filter((item): item is { title: string; moduleTitle: string } => Boolean(item));

    const firstLessons =
      moduleLeadLessons.length >= 2
        ? moduleLeadLessons.slice(0, 3)
        : syllabusModules
            .flatMap((mod) =>
              (Array.isArray(mod.lessons) ? mod.lessons : []).map((lesson) => ({
                title: lesson.title,
                moduleTitle: mod.title,
              }))
            )
            .slice(0, 3);

    const uniquePreviewModules = Array.from(
      new Set(firstLessons.map((item) => item.moduleTitle.trim()).filter(Boolean))
    );
    const hasDistinctModules = uniquePreviewModules.length > 1;
    const singleModuleHeader =
      !hasDistinctModules && uniquePreviewModules.length === 1
        ? uniquePreviewModules[0]
        : null;

    const courseHref = localizePath(`/formations/${course.slug}`, lang);

    return (
      <section className="w-full py-16 sm:py-24 lg:py-28 bg-transparent relative border-t border-[var(--border-subtle)] transition-colors duration-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
          <Reveal>
            <SectionHeader
              index="02"
              eyebrow={t("catalogue.badge", lang)}
              titlePrimary={t("une.sectionTitrePrimary", lang)}
              titleMuted={t("une.sectionTitreMuted", lang)}
              description={t("catalogue.sousTitre", lang)}
              action={
                <Link
                  href={localizePath("/formations", lang)}
                  className="group inline-flex items-center gap-2 text-[15px] sm:text-base font-semibold text-ice-white hover:text-[var(--home-orange-light)] border-b border-[var(--border-strong)] hover:border-[var(--home-orange)] py-1.5 min-h-[40px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-sm whitespace-nowrap"
                >
                  <span>{t("une.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
              }
            />
          </Reveal>

          <Reveal delayMs={60}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
              {/* Colonne gauche (5 col.) : Ancre sombre studio + couverture + métriques intégrées */}
              <div className="group lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl surface-contrast border border-black/10 dark:border-white/12 p-3.5 sm:p-5 flex flex-col justify-between gap-4">
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 65% 55% at 88% 14%, rgba(145, 75, 241,0.16) 0%, transparent 70%)",
                  }}
                  aria-hidden="true"
                />

                <Link
                  href={courseHref}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative z-10 block rounded-xl sm:rounded-2xl overflow-hidden border border-white/12 hover:border-[#914bf1]/60 bg-[#0A0D14] transition-colors"
                >
                  <CoverImage
                    src={course.coverUrl}
                    alt={
                      course.coverUrl
                        ? `${t("catalogue.couvertureAlt", lang)} ${course.title}`
                        : ""
                    }
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    imageClassName="object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                    accent="orange"
                    symbolSize={44}
                  />
                </Link>

                <div className="relative z-10 space-y-3.5 pt-1">
                  <div
                    className={`grid ${
                      durationText ? "grid-cols-3" : "grid-cols-2"
                    } divide-x divide-white/10 pt-3 border-t border-white/10`}
                  >
                    <div className="px-2 sm:px-3 text-center">
                      <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums leading-none">
                        {modulesCount > 0 ? String(modulesCount).padStart(2, "0") : "—"}
                      </p>
                      <p className="mt-1 font-mono text-[11px] sm:text-xs font-medium text-zinc-400 truncate">
                        {modulesCount === 1
                          ? t("catalogue.moduleSingulier", lang)
                          : t("catalogue.modules", lang)}
                      </p>
                    </div>

                    <div className="px-2 sm:px-3 text-center">
                      <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums leading-none">
                        {course.lessonsCount > 0
                          ? String(course.lessonsCount).padStart(2, "0")
                          : "—"}
                      </p>
                      <p className="mt-1 font-mono text-[11px] sm:text-xs font-medium text-zinc-400 truncate">
                        {course.lessonsCount === 1
                          ? t("catalogue.leconSingulier", lang)
                          : t("catalogue.lecons", lang)}
                      </p>
                    </div>

                    {durationText && (
                      <div className="px-2 sm:px-3 text-center">
                        <p className="font-display font-extrabold text-xl sm:text-2xl text-white tabular-nums leading-none">
                          {durationText}
                        </p>
                        <p className="mt-1 font-mono text-[11px] sm:text-xs font-medium text-zinc-400 truncate">
                          {t("catalogue.dureeLabel", lang)}
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="pt-3 border-t border-white/10 text-center font-sans text-xs sm:text-[13px] text-zinc-300 leading-snug">
                    {t("catalogue.inclus1", lang)}
                    <span className="mx-2 text-[#FF8457]" aria-hidden="true">
                      ·
                    </span>
                    {t("catalogue.inclus3", lang)}
                  </p>
                </div>
              </div>

              {/* Colonne droite (7 col.) : Détails éditoriaux, programme et action */}
              <div className="lg:col-span-7 rounded-2xl sm:rounded-3xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 sm:gap-6">
                <div className="space-y-2.5 sm:space-y-3">
                  {metaParts.length > 0 && (
                    <p className="font-sans text-[13px] font-semibold text-[var(--home-orange-light)]">
                      {metaParts.join(" · ")}
                    </p>
                  )}

                  <h3 className="font-display font-extrabold text-[1.45rem] sm:text-[1.95rem] lg:text-[2.1rem] text-ice-white tracking-[-0.025em] leading-[1.12] text-balance">
                    <Link
                      href={courseHref}
                      className="hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                    >
                      {course.title}
                    </Link>
                  </h3>

                  {excerpt && (
                    <p className="text-[15px] sm:text-base text-slate-600 dark:text-zinc-300 font-sans leading-relaxed line-clamp-2 sm:line-clamp-3">
                      {excerpt}
                    </p>
                  )}
                </div>

                {firstLessons.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-sans text-xs font-semibold text-slate-500 dark:text-zinc-400">
                        {t("catalogue.programme", lang)}
                      </p>
                      {singleModuleHeader && (
                        <span className="font-sans text-xs font-medium text-slate-500 dark:text-zinc-400 truncate max-w-[200px]">
                          {singleModuleHeader}
                        </span>
                      )}
                    </div>
                    <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                      {firstLessons.map((lesson, idx) => (
                        <div
                          key={`${lesson.title}-${idx}`}
                          className="py-2.5 sm:py-3 flex items-start gap-3 transition-transform duration-150 hover:translate-x-1"
                        >
                          <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-[var(--home-orange-light)] w-5 shrink-0 pt-0.5">
                            0{idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-sans text-[14.5px] sm:text-base font-semibold text-ice-white leading-snug">
                              {lesson.title}
                            </p>
                            {hasDistinctModules && lesson.moduleTitle && (
                              <p className="mt-0.5 font-sans text-xs text-slate-500 dark:text-zinc-400 truncate">
                                {lesson.moduleTitle}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
                  <div className="min-w-0 space-y-1">
                    <PriceTag
                      priceUSD={course.priceUSD}
                      priceHTG={course.priceHTG}
                      size="lg"
                      lang={lang}
                    />
                    <p className="inline-flex flex-wrap items-center gap-2 font-sans text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
                        <PaymentBrandLogo method="moncash" size="xs" />
                        <PaymentBrandLogo method="natcash" size="xs" />
                      </span>
                      <span>
                        {t("paiement.moncashTitre", lang)} &amp; {t("paiement.natcashTitre", lang)} · {t("paiement.accesTypeValeur", lang)}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={courseHref}
                    className="group/btn shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#914bf1] hover:bg-[#7432d4] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(145, 75, 241,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap w-full sm:w-auto"
                  >
                    <span>{t("catalogue.gadeFormasyon", lang)}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    );
  }

  const previewLessons = [
    {
      num: "01",
      title: t("hero.apercu.lecon1", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon1Duree", lang),
    },
    {
      num: "02",
      title: t("hero.apercu.lecon2", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon2Duree", lang),
    },
    {
      num: "03",
      title: t("hero.apercu.lecon3", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon3Duree", lang),
    },
  ];

  return (
    <section className="w-full py-16 sm:py-24 lg:py-28 bg-transparent relative border-t border-[var(--border-subtle)] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-14">
        <Reveal>
          <SectionHeader
            index="02"
            eyebrow={`${t("une.badge", lang)} · ${t("catalogue.coursEnLangue.ht", lang)}`}
            titlePrimary={t("une.sectionTitrePrimary", lang)}
            titleMuted={t("une.sectionTitreMuted", lang)}
          />
        </Reveal>

        <Reveal delayMs={60}>
          <div className="relative overflow-hidden rounded-2xl sm:rounded-[28px] surface-contrast border border-black/10 dark:border-white/12 text-white p-5 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 55% 60% at 88% 18%, rgba(145, 75, 241,0.16) 0%, rgba(145, 75, 241,0.04) 44%, transparent 72%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 lg:col-span-7 space-y-4 sm:space-y-5">
              <h3 className="font-display font-bold text-2xl sm:text-3xl lg:text-[2.1rem] text-white tracking-tight leading-[1.12] text-balance">
                {t("une.titre", lang)}
              </h3>

              <p className="text-[15px] sm:text-lg text-zinc-300 leading-relaxed font-sans max-w-xl">
                {t("une.description", lang)}
              </p>

              <div className="pt-1">
                <Link
                  href={localizePath("/formations", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-xl bg-[#914bf1] hover:bg-[#7432d4] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-10px_rgba(145, 75, 241,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <span>{t("une.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="relative z-10 lg:col-span-5 rounded-2xl bg-white/[0.04] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10 font-mono text-xs sm:text-sm text-zinc-300">
                <span>{t("hero.apercu.listeTitre", lang)}</span>
                <span className="text-[#FF8457] font-semibold">1080p HD</span>
              </div>

              <div className="divide-y divide-white/10">
                {previewLessons.map((lesson) => (
                  <div
                    key={lesson.num}
                    className="py-3.5 last:pb-1 flex items-baseline justify-between gap-3 transition-transform duration-150 hover:translate-x-1"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-[#FF8457] shrink-0">
                        {lesson.num}
                      </span>
                      <p className="font-sans text-[14.5px] sm:text-base font-medium text-white truncate">
                        {lesson.title}
                      </p>
                    </div>
                    <span className="font-mono text-xs sm:text-sm text-zinc-300 tabular-nums shrink-0">
                      {lesson.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FeaturedCourse;
