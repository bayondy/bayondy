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
    <section className="relative w-full overflow-hidden bg-[#090B10] text-white border-b border-white/10">
      {/* Halo ambiant studio discret */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 70% at 82% 24%, rgba(255,91,34,0.14) 0%, rgba(255,91,34,0.03) 48%, transparent 74%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-32 right-[10%] w-[420px] h-[420px] rounded-full border border-white/[0.04]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10 sm:py-16 lg:py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
          {/* Colonne éditoriale gauche */}
          <div className="lg:col-span-7 text-left space-y-5 sm:space-y-6">
            <div className="animate-hero-1 inline-flex items-center gap-3">
              <span className="w-6 h-px bg-[#FF5B22] shrink-0" aria-hidden="true" />
              <span className="font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.18em] text-[#FF8457]">
                {t("seo.nom", lang)} · {t("hero.badge", lang)}
              </span>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <h1 className="animate-hero-2 font-display font-bold text-[1.95rem] sm:text-[2.65rem] lg:text-[2.75rem] xl:text-[3rem] tracking-[-0.03em] text-white leading-[1.08]">
                <span className="block">{t("hero.titreLigne1", lang)}</span>
                <span className="block mt-1">
                  {t("hero.titreLigne2Prefix", lang)}
                  <span className="text-[#FF5B22]">
                    {t("hero.titreLigne2Gradient", lang)}
                  </span>
                </span>
              </h1>

              <p className="animate-hero-2 text-[15px] sm:text-lg text-zinc-300 max-w-xl leading-relaxed font-sans text-pretty">
                {t("hero.sousTitre", lang)}
              </p>
            </div>

            <div className="animate-hero-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5 pt-0.5">
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-xl bg-[#FF5B22] hover:bg-[#E84D15] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] active:scale-[0.99] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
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
                className="group inline-flex items-center justify-center sm:justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl border border-transparent sm:border-white/14 bg-transparent sm:bg-white/[0.04] hover:bg-white/[0.08] font-sans text-[15px] sm:text-base font-semibold text-zinc-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5B22] whitespace-nowrap shrink-0"
              >
                <span>{t("hero.ctaSecondaire", lang)}</span>
                <ArrowRight
                  className="w-4 h-4 text-[#FF8457] sm:text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="animate-hero-3 pt-4 sm:pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1.5 text-[13px] sm:text-sm font-sans font-medium text-zinc-400">
              {keyFacts.map((fact, idx) => (
                <React.Fragment key={fact}>
                  {idx > 0 && (
                    <span
                      className="w-1 h-1 rounded-full bg-zinc-600 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-zinc-300">{fact}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Colonne visuelle droite */}
          <div className="lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
