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
      <section className="w-full py-16 sm:py-24 bg-transparent relative border-t border-[var(--border-subtle)] transition-colors duration-200">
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
                  className="group inline-flex items-center gap-2 text-base font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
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
            <div className="group rounded-3xl surface-glass border border-[var(--border-subtle)] dark:border-white/12 shadow-[var(--card-shadow)] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between gap-5">
                <Link
                  href={courseHref}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block rounded-2xl overflow-hidden border border-[var(--border-subtle)] dark:border-white/12 hover:border-[var(--home-orange-vivid)]/55 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.65)] transition-colors bg-[var(--surface-well)]"
                >
                  <CoverImage
                    src={course.coverUrl}
                    alt={
                      course.coverUrl
                        ? `${t("catalogue.couvertureAlt", lang)} ${course.title}`
                        : ""
                    }
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    imageClassName="object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                    accent="orange"
                    symbolSize={48}
                  />
                </Link>

                <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-well)]/75">
                  <div className="px-3 py-3.5 text-center">
                    <p className="font-display font-bold text-xl sm:text-2xl text-ice-white tabular-nums leading-none">
                      {modulesCount > 0 ? modulesCount : "—"}
                    </p>
                    <p className="mt-1.5 font-mono text-xs sm:text-sm text-slate-600 dark:text-zinc-300 truncate">
                      {modulesCount === 1
                        ? t("catalogue.moduleSingulier", lang)
                        : t("catalogue.modules", lang)}
                    </p>
                  </div>

                  <div className="px-3 py-3.5 text-center">
                    <p className="font-display font-bold text-xl sm:text-2xl text-ice-white tabular-nums leading-none">
                      {course.lessonsCount > 0 ? course.lessonsCount : "—"}
                    </p>
                    <p className="mt-1.5 font-mono text-xs sm:text-sm text-slate-600 dark:text-zinc-300 truncate">
                      {course.lessonsCount === 1
                        ? t("catalogue.leconSingulier", lang)
                        : t("catalogue.lecons", lang)}
                    </p>
                  </div>

                  <div className="px-3 py-3.5 text-center">
                    {durationText ? (
                      <>
                        <p className="font-display font-bold text-xl sm:text-2xl text-ice-white tabular-nums leading-none">
                          {durationText}
                        </p>
                        <p className="mt-1.5 font-mono text-xs sm:text-sm text-slate-600 dark:text-zinc-300 truncate">
                          {t("catalogue.dureeLabel", lang)}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="inline-flex items-center justify-center gap-1.5 font-display font-bold text-base sm:text-lg text-ice-white leading-none">
                          <PaymentBrandLogo method="moncash" size="xs" />
                          <span>{t("paiement.moncashTitre", lang)}</span>
                        </p>
                        <p className="mt-1.5 font-mono text-xs sm:text-sm text-slate-600 dark:text-zinc-300 truncate">
                          {t("paiement.accesTypeValeur", lang)}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                <div className="space-y-3.5">
                  {metaParts.length > 0 && (
                    <p className="font-mono text-sm text-[var(--home-orange-light)] font-medium tabular-nums">
                      {metaParts.join(" · ")}
                    </p>
                  )}

                  <h3 className="font-display font-bold text-2xl sm:text-[2rem] text-ice-white tracking-tight leading-[1.12] text-balance">
                    <Link
                      href={courseHref}
                      className="hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                    >
                      {course.title}
                    </Link>
                  </h3>

                  {excerpt && (
                    <p className="text-base sm:text-[17px] text-slate-700 dark:text-zinc-300 font-sans leading-relaxed max-w-2xl">
                      {excerpt}
                    </p>
                  )}
                </div>

                {firstLessons.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-300">
                        {t("catalogue.programme", lang)}
                      </p>
                      {singleModuleHeader && (
                        <span className="font-mono text-xs sm:text-sm text-slate-500 dark:text-zinc-400 truncate max-w-[200px]">
                          {singleModuleHeader}
                        </span>
                      )}
                    </div>
                    <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                      {firstLessons.map((lesson, idx) => (
                        <div
                          key={`${lesson.title}-${idx}`}
                          className="group/row py-3.5 flex items-baseline justify-between gap-4 transition-transform duration-150 hover:translate-x-1"
                        >
                          <div className="flex items-baseline gap-3.5 min-w-0">
                            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--home-orange-light)] shrink-0">
                              0{idx + 1}
                            </span>
                            <p className="font-sans text-base font-medium text-ice-white truncate">
                              {lesson.title}
                            </p>
                          </div>
                          {hasDistinctModules && lesson.moduleTitle && (
                            <span className="font-mono text-xs sm:text-sm text-slate-600 dark:text-zinc-400 truncate shrink-0 max-w-[180px]">
                              {lesson.moduleTitle}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="min-w-0 space-y-1.5">
                    <PriceTag
                      priceUSD={course.priceUSD}
                      priceHTG={course.priceHTG}
                      size="lg"
                      lang={lang}
                    />
                    <p className="inline-flex items-center gap-2 font-sans text-sm text-slate-600 dark:text-zinc-300">
                      <PaymentBrandLogo method="moncash" size="xs" />
                      <span>
                        {t("paiement.moncashTitre", lang)} · {t("paiement.accesTypeValeur", lang)}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={courseHref}
                    className="group/btn shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-base font-semibold shadow-[0_10px_24px_-8px_rgba(255,91,34,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap w-full sm:w-auto"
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
    <section className="w-full py-16 sm:py-24 bg-transparent relative border-t border-[var(--border-subtle)] transition-colors duration-200">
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
          <div className="relative overflow-hidden rounded-3xl surface-contrast border border-white/12 text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div
              className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full border border-white/[0.07]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 opacity-85"
              style={{
                background:
                  "radial-gradient(circle at 88% 18%, rgba(255,91,34,0.20) 0%, rgba(255,91,34,0.05) 36%, transparent 65%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 lg:col-span-6 space-y-5">
              <h3 className="font-display font-bold text-2xl sm:text-3xl lg:text-[2.1rem] text-white tracking-tight leading-[1.12] text-balance">
                {t("une.titre", lang)}
              </h3>

              <p className="text-base sm:text-lg text-zinc-200 leading-relaxed font-sans max-w-xl">
                {t("une.description", lang)}
              </p>

              <div className="pt-2">
                <Link
                  href={localizePath("/formations", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-base font-semibold shadow-[0_10px_24px_-8px_rgba(255,91,34,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                >
                  <span>{t("une.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            <div className="relative z-10 lg:col-span-6 rounded-2xl bg-white/[0.05] border border-white/10 p-5 sm:p-6 backdrop-blur-xs">
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/10 font-mono text-xs sm:text-sm text-zinc-300">
                <span>{t("hero.apercu.listeTitre", lang)}</span>
                <span className="text-[#FF7A47] font-semibold">1080p HD</span>
              </div>

              <div className="divide-y divide-white/10">
                {previewLessons.map((lesson) => (
                  <div
                    key={lesson.num}
                    className="py-4 last:pb-1 flex items-baseline justify-between gap-4 transition-transform duration-150 hover:translate-x-1"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#FF7A47] shrink-0">
                        {lesson.num}
                      </span>
                      <p className="font-sans text-base sm:text-[17px] font-medium text-white truncate">
                        {lesson.title}
                      </p>
                    </div>
                    <span className="font-mono text-sm text-zinc-300 tabular-nums shrink-0">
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
