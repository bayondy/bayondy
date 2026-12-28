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
    "MonCash · NatCash",
  ];

  return (
    <section className="relative w-full overflow-hidden bg-[#090B10] text-white border-b border-white/10">
      {/* Halo ambiant studio discret */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 72% at 84% 24%, rgba(145, 75, 241,0.16) 0%, rgba(145, 75, 241,0.035) 48%, transparent 74%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-32 right-[10%] w-[440px] h-[440px] rounded-full border border-white/[0.045]"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:py-20 lg:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 sm:gap-12 lg:gap-14 items-center">
          {/* Colonne éditoriale gauche */}
          <div className="lg:col-span-7 text-left space-y-6 sm:space-y-7">
            <div className="animate-hero-1 inline-flex items-center gap-3">
              <span className="w-7 h-px bg-[#914bf1] shrink-0" aria-hidden="true" />
              <span className="font-sans text-[13px] sm:text-sm font-medium tracking-[0.01em] text-[#FF9A73]">
                {t("seo.nom", lang)} · {t("hero.badge", lang)}
              </span>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <h1 className="animate-hero-2 font-display font-extrabold text-[2.15rem] sm:text-[3rem] lg:text-[3.35rem] xl:text-[3.55rem] tracking-[-0.035em] text-white leading-[1.06] text-balance">
                <span className="block">{t("hero.titreLigne1", lang)}</span>
                <span className="block mt-1">
                  {t("hero.titreLigne2Prefix", lang)}
                  <span className="text-[#914bf1]">
                    {t("hero.titreLigne2Gradient", lang)}
                  </span>
                </span>
              </h1>

              <p className="animate-hero-2 text-[15.5px] sm:text-lg text-zinc-300 max-w-[54ch] leading-[1.65] font-sans text-pretty">
                {t("hero.sousTitre", lang)}
              </p>
            </div>

            <div className="animate-hero-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <Link
                href={localizePath("/formations", lang)}
                className="group inline-flex items-center justify-center gap-2.5 min-h-[50px] px-7 py-3.5 rounded-xl bg-[#914bf1] hover:bg-[#7432d4] text-white font-sans text-[15px] sm:text-base font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_12px_28px_-10px_rgba(145, 75, 241,0.52)] active:scale-[0.99] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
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
                className="group inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[50px] px-5 py-2.5 sm:py-3 rounded-xl border border-transparent sm:border-white/14 bg-transparent sm:bg-white/[0.04] hover:bg-white/[0.09] font-sans text-[15px] sm:text-base font-semibold text-zinc-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#914bf1] whitespace-nowrap shrink-0"
              >
                <span>{t("hero.ctaSecondaire", lang)}</span>
                <ArrowRight
                  className="w-4 h-4 text-[#a870f6] sm:text-zinc-400 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="animate-hero-3 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] sm:text-sm font-sans font-medium text-zinc-400">
              {keyFacts.map((fact, idx) => (
                <React.Fragment key={fact}>
                  {idx > 0 && (
                    <span className="text-zinc-600 select-none" aria-hidden="true">
                      ·
                    </span>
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
