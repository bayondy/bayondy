import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { getPublishedCourses } from "@/lib/courses/queries";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { formatDuration } from "@/lib/courses/format";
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
    const lessonsLabel =
      course.lessonsCount > 0
        ? `${course.lessonsCount} ${
            course.lessonsCount > 1
              ? t("catalogue.lecons", lang)
              : t("catalogue.leconSingulier", lang)
          }`
        : "";
    const metaParts = [levelLabel, languageLabel, lessonsLabel, durationText].filter(
      Boolean
    );

    const excerpt = extractCourseExcerpt(
      course.shortDescription,
      course.description,
      170
    );

    const firstLessons = (Array.isArray(course.syllabus) ? course.syllabus : [])
      .flatMap((mod) =>
        (Array.isArray(mod.lessons) ? mod.lessons : []).map((lesson) => ({
          title: lesson.title,
          moduleTitle: mod.title,
        }))
      )
      .slice(0, 3);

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
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
                >
                  <span>{t("une.cta", lang)}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[var(--home-orange-light)] transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
              }
            />
          </Reveal>

          <Reveal delayMs={60}>
            <div className="group rounded-2xl surface-glass border border-[var(--border-subtle)] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col">
                <Link
                  href={courseHref}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block flex-1 rounded-xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--home-orange-vivid)]/50 transition-colors"
                >
                  <CoverImage
                    src={course.coverUrl}
                    alt={
                      course.coverUrl
                        ? `${t("catalogue.couvertureAlt", lang)} ${course.title}`
                        : ""
                    }
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    imageClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    className="lg:h-full lg:aspect-auto lg:min-h-[280px]"
                    accent="orange"
                    symbolSize={48}
                  />
                </Link>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  {metaParts.length > 0 && (
                    <p className="font-mono text-xs text-[var(--home-orange-light)] font-medium tabular-nums">
                      {metaParts.join(" · ")}
                    </p>
                  )}

                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white tracking-tight leading-[1.12] text-balance">
                    <Link
                      href={courseHref}
                      className="hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded"
                    >
                      {course.title}
                    </Link>
                  </h3>

                  {excerpt && (
                    <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-300 font-sans leading-relaxed max-w-2xl">
                      {excerpt}
                    </p>
                  )}
                </div>

                {firstLessons.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-600 dark:text-zinc-400">
                      {t("catalogue.programme", lang)}
                    </p>
                    <div className="border-y border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                      {firstLessons.map((lesson, idx) => (
                        <div
                          key={`${lesson.title}-${idx}`}
                          className="group/row py-3 flex items-baseline justify-between gap-4 transition-transform duration-150 hover:translate-x-1"
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--home-orange-light)] shrink-0">
                              0{idx + 1}
                            </span>
                            <p className="font-sans text-sm font-medium text-ice-white truncate">
                              {lesson.title}
                            </p>
                          </div>
                          {lesson.moduleTitle && (
                            <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 truncate shrink-0 max-w-[170px]">
                              {lesson.moduleTitle}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="space-y-1">
                    <PriceTag
                      priceUSD={course.priceUSD}
                      priceHTG={course.priceHTG}
                      size="sm"
                      lang={lang}
                    />
                    <p className="font-sans text-xs text-slate-600 dark:text-zinc-400">
                      {t("paiement.uniquePaiement", lang)} · {t("paiement.moncashTitre", lang)}
                    </p>
                  </div>

                  <Link
                    href={courseHref}
                    className="group/btn inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[0_8px_22px_-8px_var(--home-orange-glow)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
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
          <div className="rounded-2xl surface-glass border border-[var(--border-subtle)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6 space-y-5">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white tracking-tight leading-[1.12] text-balance">
                {t("une.titre", lang)}
              </h3>

              <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-300 leading-relaxed font-sans max-w-xl">
                {t("une.description", lang)}
              </p>

              <div className="pt-2">
                <Link
                  href={localizePath("/formations", lang)}
                  className="group inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[0_8px_22px_-8px_var(--home-orange-glow)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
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

            <div className="lg:col-span-6">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)] font-mono text-xs text-slate-600 dark:text-zinc-400">
                <span>{t("hero.apercu.listeTitre", lang)}</span>
                <span>1080p HD</span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                {previewLessons.map((lesson) => (
                  <div
                    key={lesson.num}
                    className="py-4 flex items-baseline justify-between gap-4 transition-transform duration-150 hover:translate-x-1"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--home-orange-light)] shrink-0">
                        {lesson.num}
                      </span>
                      <p className="font-sans text-sm sm:text-base font-medium text-ice-white truncate">
                        {lesson.title}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-600 dark:text-zinc-400 tabular-nums shrink-0">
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
