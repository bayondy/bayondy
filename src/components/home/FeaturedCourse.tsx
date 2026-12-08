import React from "react";
import { ArrowRight, BookOpen, Check, Clock, Play } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function FeaturedCourse({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const highlights = [
    t("fonctionnalites.creole.titre", lang),
    t("catalogue.atoutMobile", lang),
    t("catalogue.atoutRythme", lang),
  ];

  const previewLessons = [
    {
      num: "01",
      title: t("hero.apercu.lecon1", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon1Duree", lang),
      tag: t("etapes.aprann.titre", lang),
    },
    {
      num: "02",
      title: t("hero.apercu.lecon2", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon2Duree", lang),
      tag: t("etapes.kreye.titre", lang),
    },
    {
      num: "03",
      title: t("hero.apercu.lecon3", lang).replace(/^\d+\.\s*/, ""),
      duration: t("hero.apercu.lecon3Duree", lang),
      tag: t("etapes.avanse.titre", lang),
    },
  ];

  return (
    <section className="w-full py-16 sm:py-28 bg-transparent relative transition-colors duration-200">
      <div className="section-hairline absolute top-0 inset-x-0 h-px" aria-hidden="true" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--home-orange-light)] mb-3 sm:mb-4">
              {t("une.badge", lang)}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl text-ice-white tracking-tight leading-[1.08] text-balance">
              {t("une.titre", lang)}
            </h2>
          </div>

          {/* Fiche éditoriale unifiée à filet central — zéro boîte noire vide imbriquée */}
          <div className="rounded-3xl surface-glass border border-[var(--border-subtle)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-y lg:divide-y-0 divide-[var(--border-subtle)]">
            {/* Colonne gauche : Présentation & action */}
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--home-orange-light)]">
                  <BookOpen
                    className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)]"
                    aria-hidden="true"
                  />
                  <span>{t("catalogue.coursEnLangue.ht", lang)}</span>
                </div>

                <h3 className="font-display font-bold text-2xl sm:text-3xl text-ice-white leading-snug text-balance">
                  {t("hero.apercu.titre", lang)}
                </h3>

                <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-300 leading-relaxed font-sans">
                  {t("une.description", lang)}
                </p>
              </div>

              <div className="space-y-6">
                <ul className="space-y-2.5 pt-5 border-t border-[var(--border-subtle)]">
                  {highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-ice-white font-sans font-medium"
                    >
                      <Check
                        className="w-4 h-4 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] shrink-0"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div>
                  <Button
                    href={localizePath("/formations", lang)}
                    variant="principal"
                    accent="orange"
                    className="w-full sm:w-auto pl-6 pr-2.5 py-2 justify-between sm:justify-center"
                  >
                    <span>{t("une.cta", lang)}</span>
                    <span
                      className="w-7 h-7 rounded-full bg-[var(--home-orange-fg)] text-[var(--home-orange)] inline-flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                      aria-hidden="true"
                    >
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Colonne droite : Aperçu structuré du programme */}
            <div className="lg:col-span-6 p-6 sm:p-10 bg-[var(--surface-well)]/45 dark:bg-white/[0.02] flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-zinc-300">
                  {t("hero.apercu.listeTitre", lang)}
                </span>
                <span className="font-mono text-xs font-semibold text-[var(--home-orange-light)]">
                  {t("bento.badgeCreole", lang)}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] flex-1 flex flex-col justify-center">
                {previewLessons.map((lesson, idx) => (
                  <div
                    key={lesson.num}
                    className="py-4 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl font-mono text-xs font-semibold inline-flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? "bg-[var(--home-orange)] text-[var(--home-orange-fg)]"
                            : "bg-[var(--deep-navy)] dark:bg-white/[0.05] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300"
                        }`}
                      >
                        {idx === 0 ? (
                          <Play className="w-3.5 h-3.5 translate-x-[1px] fill-current" aria-hidden="true" />
                        ) : (
                          lesson.num
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-sans text-sm font-semibold text-ice-white truncate">
                          {lesson.title}
                        </p>
                        <p className="font-mono text-[11px] text-slate-600 dark:text-zinc-400 mt-0.5">
                          {lesson.num} · {lesson.tag}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-700 dark:text-zinc-300 tabular-nums shrink-0">
                      <Clock className="w-3 h-3 text-slate-500 dark:text-zinc-500" aria-hidden="true" />
                      <span>{lesson.duration}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                <span>{t("affirmation.sousTexte", lang)}</span>
                <span className="text-[var(--home-orange-light)] font-semibold">
                  1080p HD
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default FeaturedCourse;
