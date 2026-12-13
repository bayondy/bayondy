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
    <section className="relative w-full pt-5 pb-10 sm:pt-8 sm:pb-14 bg-transparent transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="relative overflow-hidden rounded-3xl surface-contrast border border-white/12 text-white px-6 py-8 sm:px-10 sm:py-12">
          <div
            className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full border border-white/[0.08]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-90"
            style={{
              background:
                "radial-gradient(circle at 88% 18%, rgba(255,91,34,0.22) 0%, rgba(255,91,34,0.06) 38%, transparent 66%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Colonne éditoriale gauche */}
            <div className="lg:col-span-6 text-left space-y-6">
              <div className="animate-hero-1 inline-flex items-center gap-3">
                <span className="w-6 h-px bg-[#FF5B22] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-[#FF7A47]">
                  {t("seo.nom", lang)} · {t("hero.badge", lang)}
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="animate-hero-2 font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.5rem] tracking-[-0.03em] text-white leading-[1.06] text-balance">
                  <span className="block">{t("hero.titreLigne1", lang)}</span>
                  <span className="block mt-1">
                    {t("hero.titreLigne2Prefix", lang)}
                    <span className="text-[#FF5B22]">
                      {t("hero.titreLigne2Gradient", lang)}
                    </span>
                  </span>
                </h1>

                <p className="animate-hero-2 text-base sm:text-lg lg:text-[1.1875rem] text-zinc-200 max-w-xl leading-relaxed font-sans text-balance">
                  {t("hero.sousTitre", lang)}
                </p>
              </div>

              <div className="animate-hero-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4 pt-1">
                <Link
                  href={localizePath("/formations", lang)}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-base font-semibold shadow-[0_12px_28px_-10px_rgba(255,91,34,0.55)] active:scale-[0.99] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                >
                  <span>{t("hero.cta", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="#kijan"
                  className="group inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.11] font-sans text-base font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] whitespace-nowrap"
                >
                  <span>{t("hero.ctaSecondaire", lang)}</span>
                  <ArrowRight
                    className="w-4 h-4 text-zinc-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="animate-hero-3 pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-mono text-zinc-300">
                {keyFacts.map((fact, idx) => (
                  <React.Fragment key={fact}>
                    {idx > 0 && <span className="text-zinc-500" aria-hidden="true">·</span>}
                    <span>{fact}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Colonne visuelle droite — Carte verre fumé inspirée du suivi de progression */}
            <div className="lg:col-span-6">
              <HeroPreview />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
