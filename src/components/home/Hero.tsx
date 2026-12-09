import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { HeroPreview } from "@/components/home/HeroPreview";

export function Hero({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const keyFacts = [
    t("bento.badgeCreole", lang),
    t("bento.badgeMobile", lang),
    "MonCash",
  ];

  return (
    <section className="relative w-full pt-5 pb-12 sm:pt-14 sm:pb-24 bg-transparent transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
          {/* Colonne éditoriale gauche */}
          <div className="lg:col-span-6 text-left">
            <p className="animate-hero-1 font-mono text-xs font-medium tracking-wide text-[var(--home-orange-light)] mb-3 sm:mb-4">
              {t("seo.nom", lang)} · {t("hero.badge", lang)}
            </p>

            <h1 className="animate-hero-2 font-display font-bold text-[2rem] sm:text-5xl lg:text-[3.5rem] tracking-[-0.03em] text-ice-white leading-[1.06] text-balance">
              <span className="block">{t("hero.titreLigne1", lang)}</span>
              <span className="block">
                {t("hero.titreLigne2Prefix", lang)}
                <span className="text-[var(--home-orange)]">
                  {t("hero.titreLigne2Gradient", lang)}
                </span>
              </span>
            </h1>

            <p className="animate-hero-2 mt-3.5 sm:mt-5 text-[15px] sm:text-[17px] text-slate-700 dark:text-zinc-300 max-w-lg leading-relaxed font-sans text-balance">
              {t("hero.sousTitre", lang)}
            </p>

            <div className="animate-hero-3 mt-5 sm:mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[var(--home-orange)] hover:brightness-110 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[0_8px_22px_-8px_var(--home-orange-glow)] transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian whitespace-nowrap"
              >
                <span>{t("hero.cta", lang)}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="#kijan"
                className="group inline-flex items-center gap-1.5 min-h-[44px] py-2 font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] rounded-md whitespace-nowrap"
              >
                <span>{t("hero.ctaSecondaire", lang)}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400 group-hover:text-[var(--home-orange-light)] group-hover:translate-x-0.5 transition-all"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="animate-hero-3 mt-6 pt-4 sm:mt-8 sm:pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600 dark:text-zinc-400">
              {keyFacts.map((fact, idx) => (
                <React.Fragment key={fact}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{fact}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Colonne visuelle droite */}
          <div className="lg:col-span-6">
            <HeroPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
