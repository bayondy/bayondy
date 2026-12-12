import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { HeroPreview } from "@/components/home/HeroPreview";
import { HeroUnderlineWord } from "@/components/ui/HeroUnderlineWord";

export function Hero({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const keyFacts = [
    t("bento.badgeCreole", lang),
    t("bento.badgeMobile", lang),
    "MonCash",
  ];

  return (
    <section className="relative w-full pt-6 pb-12 sm:pt-14 sm:pb-20 bg-transparent transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Colonne éditoriale gauche */}
          <div className="lg:col-span-6 text-left">
            <p className="animate-hero-1 font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] text-[var(--home-orange-light)] mb-3.5 sm:mb-4">
              {t("seo.nom", lang)} · {t("hero.badge", lang)}
            </p>

            <h1 className="animate-hero-2 font-display font-extrabold text-[2.25rem] sm:text-5xl lg:text-[3.65rem] tracking-[-0.035em] text-ice-white leading-[1.04] text-balance">
              <span className="block">{t("hero.titreLigne1", lang)}</span>
              <span className="block mt-1">
                {t("hero.titreLigne2Prefix", lang)}
                <HeroUnderlineWord>
                  {t("hero.titreLigne2Gradient", lang)}
                </HeroUnderlineWord>
              </span>
            </h1>

            <p className="animate-hero-2 mt-4 sm:mt-6 text-[15.5px] sm:text-[17.5px] text-slate-600 dark:text-zinc-300 max-w-lg leading-[1.6] font-sans text-balance">
              {t("hero.sousTitre", lang)}
            </p>

            <div className="animate-hero-3 mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-5">
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF6B36] dark:to-[var(--home-orange)] hover:brightness-105 text-[var(--home-orange-fg)] font-sans text-sm font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-8px_var(--home-orange-glow)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian whitespace-nowrap"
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
                className="group inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--border-strong)] sm:border-transparent sm:px-2 bg-white/70 sm:bg-transparent dark:bg-white/[0.03] sm:dark:bg-transparent font-sans text-sm font-semibold text-ice-white hover:text-[var(--home-orange-light)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--home-orange-light)] whitespace-nowrap"
              >
                <span>{t("hero.ctaSecondaire", lang)}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400 group-hover:text-[var(--home-orange-light)] group-hover:translate-x-0.5 transition-all"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="animate-hero-3 mt-7 pt-4 sm:mt-9 sm:pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600 dark:text-zinc-400">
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
